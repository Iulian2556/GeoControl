import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { BadRequestError } from "@models/errors/BadRequestError";
import { isValid, parseISO } from "date-fns";

import { logInfo } from "@services/loggingService";

export function findOrThrowNotFound<T>(
  array: T[],
  predicate: (item: T) => boolean,
  errorMessage: string
): T {
  const item = array.find(predicate);
  if (!item) {
    throw new NotFoundError(errorMessage);
  }
  return item;
}

export function throwConflictIfFound<T>(
  array: T[],
  predicate: (item: T) => boolean,
  errorMessage: string
): void {
  if (array.find(predicate)) {
    throw new ConflictError(errorMessage);
  }
}

export function throwBadRequestIfMissing<T>(
  array: T[],
  predicate: (item: T) => boolean,
  errorMessage: (param: T) => string
): void {
  const invalidParam = array.find(predicate);
  if (invalidParam) {
    logInfo(`[throwBadRequestIfMissing] Invalid data: ${invalidParam}`);
    throw new BadRequestError(errorMessage(invalidParam));
  }
}

export function check_var_invalid(value: any) {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.length === 0) ||
    (Array.isArray(value) && value.length === 0)
  );
}

export function throwBadRequestIfMissingObject<T extends object>(obj: T): void {
  throwBadRequestIfMissing(
    Object.entries(obj) as [keyof T, any],
    ([, value]) => check_var_invalid(value),
    ([key]) => `Parameter '${String(key)}' is required`
  );
}

export function buildParamsObject<R extends object, O extends object>(
  required: R,
  optional: O
): R & Partial<O> {
  const result: Partial<R & O> = { ...required };

  for (const [key, value] of Object.entries(optional)) {
    if (!check_var_invalid(value)) {
      result[key] = value;
    }
  }

  return result as R & Partial<O>;
}

export function parseISODateParamToUTC(param: unknown): Date | undefined {
  if (typeof param !== "string") return undefined;

  const date = parseISO(decodeURIComponent(param));
  return isValid(date) ? new Date(date.getTime()) : undefined;
}

export function parseStringArrayParam(param?: unknown): string[] | undefined {
  if (Array.isArray(param)) {
    return param
      .map((s) => (typeof s === "string" ? s.trim() : ""))
      .join(",")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");
  }

  if (typeof param === "string") {
    return param
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");
  }

  return undefined;
}
