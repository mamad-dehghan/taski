import {useMemo} from "react";
import {useLiveQuery} from "dexie-react-hooks";
import {CategoryModel} from "../dataModels/category";
import {readAllCategories} from "../database/category";

export const useCategoriesById = (): Map<number, CategoryModel> => {
    const categories = useLiveQuery(readAllCategories);
    return useMemo(
        () => new Map((categories ?? []).map((category) => [category.id, category])),
        [categories]
    );
};
