import React, {useRef} from "react";
import {Button, Divider, fillOptions, useToast} from "kitty";
import {createBackup, importBackup} from "../../../utils/database/backup";

export const DataSection = () => {
    const {toast} = useToast();
    const fileInput = useRef<HTMLInputElement>(null);

    const handleExport = async () => {
        try {
            const backup = await createBackup();
            const blob = new Blob([JSON.stringify(backup, null, 2)], {type: "application/json"});
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `taski-backup-${new Date().toISOString().slice(0, 10)}.json`;
            link.click();
            URL.revokeObjectURL(url);
            toast(`Exported ${backup.tasks.length} tasks.`, {id: "backup-export"});
        } catch (error) {
            toast(error instanceof Error ? error.message : "Could not export data.", {
                id: "backup-export-error",
            });
        }
    };

    const handleImport = async (file: File) => {
        if (!window.confirm("Replace all current tasks and categories with this backup?")) return;
        try {
            const backup = await importBackup(await file.text());
            toast(`Imported ${backup.tasks.length} tasks.`, {id: "backup-import"});
        } catch (error) {
            toast(error instanceof Error ? error.message : "Could not import data.", {
                id: "backup-import-error",
            });
        }
    };

    return (
        <div className="section">
            <div className="section-header">
                <p className="section-title">Data</p>
                <Divider type="fullWidth" />
            </div>
            <div className="data-section--actions">
                <Button type="button" onClick={handleExport}>
                    Export JSON
                </Button>
                <Button
                    type="button"
                    fill={fillOptions.outline}
                    onClick={() => fileInput.current?.click()}
                >
                    Import JSON
                </Button>
            </div>
            <input
                ref={fileInput}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void handleImport(file);
                }}
            />
        </div>
    );
};
