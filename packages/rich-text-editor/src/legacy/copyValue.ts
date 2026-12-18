/* (c) Copyright Frontify Ltd., all rights reserved. */

type CopyFrame = { source: object; target: object };
/** How many value nodes (objects, arrays and their entries) a conversion may still copy; below zero means it asked for more. */
export type CopyBudget = { remaining: number };
type ComparisonFrame = { first: unknown; second: unknown };

// defineProperty keeps a source key such as `__proto__` an own property instead of reaching the prototype.
export const setOwn = (target: object, key: string, value: unknown): void => {
    Object.defineProperty(target, key, { value, enumerable: true, writable: true, configurable: true });
};

export const createContainer = (source: object): object => {
    if (Array.isArray(source)) {
        return [];
    }

    return {};
};

export const createCopyBudget = (limit: number): CopyBudget => {
    return { remaining: limit };
};

/** Charges `count` value nodes to the budget and returns whether it still holds, that is whether none is owed. */
export const chargeCopyBudget = (budget: CopyBudget, count: number): boolean => {
    budget.remaining -= count;

    return budget.remaining >= 0;
};

/** Whether a conversion asked for more copies than the budget allows. */
export const isCopyBudgetExhausted = (budget: CopyBudget): boolean => {
    return budget.remaining < 0;
};

/**
 * Deep copy without recursion, so a hostile property value cannot exhaust the stack.
 * Every object, array and entry copied is charged to the budget; once it runs out the copy stops and returns undefined.
 */
export const copyValue = (value: unknown, budget: CopyBudget): unknown => {
    if (typeof value !== 'object' || value === null) {
        return value;
    }

    chargeCopyBudget(budget, 1);
    const root = createContainer(value);
    const pending: CopyFrame[] = [{ source: value, target: root }];

    while (pending.length > 0) {
        const frame = pending.pop();
        if (frame === undefined) {
            break;
        }

        for (const key of Object.keys(frame.source)) {
            if (!chargeCopyBudget(budget, 1)) {
                return undefined;
            }

            const child: unknown = Reflect.get(frame.source, key);

            if (typeof child === 'object' && child !== null) {
                chargeCopyBudget(budget, 1);
                const copy = createContainer(child);
                setOwn(frame.target, key, copy);
                pending.push({ source: child, target: copy });
            } else {
                setOwn(frame.target, key, child);
            }
        }
    }

    return root;
};

/** Compares two values by own keys without recursion, so a hostile nested value cannot exhaust the stack. */
export const isDeepEqual = (first: unknown, second: unknown): boolean => {
    const pending: ComparisonFrame[] = [{ first, second }];

    while (pending.length > 0) {
        const frame = pending.pop();
        if (frame === undefined) {
            break;
        }

        const { first: left, second: right } = frame;
        if (left === right) {
            continue;
        }

        if (typeof left !== 'object' || left === null || typeof right !== 'object' || right === null) {
            return false;
        }

        const keys = Object.keys(left);
        if (Array.isArray(left) !== Array.isArray(right) || keys.length !== Object.keys(right).length) {
            return false;
        }

        for (const key of keys) {
            if (!Object.prototype.propertyIsEnumerable.call(right, key)) {
                return false;
            }

            pending.push({ first: Reflect.get(left, key), second: Reflect.get(right, key) });
        }
    }

    return true;
};
