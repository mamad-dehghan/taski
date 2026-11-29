import "fake-indexeddb/auto";
import dayjs from "dayjs";
import jalaliday from "jalaliday";

// The app registers jalaliday in main.tsx; tests need the same dayjs plugins.
dayjs.extend(jalaliday);
