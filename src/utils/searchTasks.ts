import {CategoryModel} from "./dataModels/category";
import {DexieTaskModel} from "./dataModels/task";

export const filterTasks = (
    tasks: DexieTaskModel[],
    inputValue: string,
    categories: CategoryModel[],
    tags: string[]
): DexieTaskModel[] =>
    tasks
        .filter(
            (task) =>
                task.title.includes(inputValue) ||
                task.description?.includes(inputValue) ||
                task.tags?.includes(inputValue)
        )
        .filter(
            (task) =>
                categories.length === 0 ||
                categories.some((category) => category.id === task.categoryId)
        )
        .filter((task) => tags.length === 0 || tags.some((tag) => task.tags?.includes(tag)));
