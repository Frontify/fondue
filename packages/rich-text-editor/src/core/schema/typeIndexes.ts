/* (c) Copyright Frontify Ltd., all rights reserved. */

/** An item with how many items of its type come before it in the list. */
export type TypeIndexed<TItem extends { type: string }> = {
    item: TItem;
    typeIndex: number;
};

/** Pairs each item with how many items of its type come before it. */
export const withTypeIndexes = <TItem extends { type: string }>(items: readonly TItem[]): TypeIndexed<TItem>[] => {
    const countByType = new Map<string, number>();
    const indexed: TypeIndexed<TItem>[] = [];

    for (const item of items) {
        const typeIndex = countByType.get(item.type) ?? 0;
        countByType.set(item.type, typeIndex + 1);
        indexed.push({ item, typeIndex });
    }

    return indexed;
};
