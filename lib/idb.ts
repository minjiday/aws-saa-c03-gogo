"use client";

import type { AttemptRecord, Question, StudyMeta, UserQuestionState } from "@/types/exam";

const DB_NAME = "aws-saa-c03-repeat-coach";
const DB_VERSION = 1;

type MetaRecord = {
  key: string;
  value: unknown;
};

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB is not available."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains("questionStates")) {
        database.createObjectStore("questionStates", { keyPath: "questionId" });
      }

      if (!database.objectStoreNames.contains("attempts")) {
        database.createObjectStore("attempts", { keyPath: "id" });
      }

      if (!database.objectStoreNames.contains("customQuestions")) {
        database.createObjectStore("customQuestions", { keyPath: "id" });
      }

      if (!database.objectStoreNames.contains("meta")) {
        database.createObjectStore("meta", { keyPath: "key" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Failed to open IndexedDB."));
  });
}

async function withStore<T>(
  storeName: "questionStates" | "attempts" | "customQuestions" | "meta",
  mode: IDBTransactionMode,
  callback: (store: IDBObjectStore) => Promise<T> | T,
) {
  const database = await openDatabase();

  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);

    Promise.resolve(callback(store))
      .then((result) => {
        transaction.oncomplete = () => {
          database.close();
          resolve(result);
        };
        transaction.onerror = () => {
          database.close();
          reject(transaction.error ?? new Error("IndexedDB transaction failed."));
        };
      })
      .catch((error) => {
        database.close();
        reject(error);
      });
  });
}

function requestToPromise<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed."));
  });
}

export async function getAllQuestionStates() {
  return withStore("questionStates", "readonly", (store) =>
    requestToPromise(store.getAll() as IDBRequest<UserQuestionState[]>),
  );
}

export async function putQuestionState(state: UserQuestionState) {
  return withStore("questionStates", "readwrite", (store) => requestToPromise(store.put(state)));
}

export async function getAllAttempts() {
  return withStore("attempts", "readonly", (store) =>
    requestToPromise(store.getAll() as IDBRequest<AttemptRecord[]>),
  );
}

export async function addAttempt(attempt: AttemptRecord) {
  return withStore("attempts", "readwrite", (store) => requestToPromise(store.put(attempt)));
}

export async function getAllCustomQuestions() {
  return withStore("customQuestions", "readonly", (store) =>
    requestToPromise(store.getAll() as IDBRequest<Question[]>),
  );
}

export async function bulkPutCustomQuestions(questions: Question[]) {
  return withStore("customQuestions", "readwrite", (store) =>
    Promise.all(questions.map((question) => requestToPromise(store.put(question)))),
  );
}

export async function getMeta<T>(key: string, fallback: T) {
  return withStore("meta", "readonly", async (store) => {
    const record = (await requestToPromise(store.get(key))) as MetaRecord | undefined;
    return (record?.value as T | undefined) ?? fallback;
  });
}

export async function setMeta<T>(key: string, value: T) {
  return withStore("meta", "readwrite", (store) => requestToPromise(store.put({ key, value })));
}

export async function getStudyMeta() {
  const fallback: StudyMeta = {
    currentCycle: 1,
    installedAt: new Date().toISOString(),
  };

  const meta = await getMeta("studyMeta", fallback);

  if (!meta.installedAt) {
    await setMeta("studyMeta", fallback);
    return fallback;
  }

  return meta;
}

export async function setStudyMeta(meta: StudyMeta) {
  return setMeta("studyMeta", meta);
}

export async function clearProgressStores() {
  const meta = await getStudyMeta();

  await Promise.all([
    withStore("questionStates", "readwrite", (store) => requestToPromise(store.clear())),
    withStore("attempts", "readwrite", (store) => requestToPromise(store.clear())),
    setStudyMeta({
      currentCycle: 1,
      installedAt: meta.installedAt,
    }),
  ]);
}
