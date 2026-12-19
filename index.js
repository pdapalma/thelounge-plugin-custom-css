"use strict";

const fs = require("node:fs");
const path = require("node:path");

module.exports = {
    onServerStart(api) {
        const pluginDir = api.Config.getPersistentStorageDir();

        const cssDir = path.resolve(
            pluginDir, "..", "..", "..", "custom-css"
        );

        const cssFile = path.join(cssDir, "style.css");
        const linkFile = path.join(pluginDir, "style.css");
        const defaultFile = path.join(__dirname, "default.css");

        try {
            fs.mkdirSync(cssDir, { recursive: true });

            // Never overwrite existing custom CSS.
            if (!fs.existsSync(cssFile)) {
                fs.copyFileSync(
                    defaultFile,
                    cssFile,
                    fs.constants.COPYFILE_EXCL
                );
            }

            // Preserve an existing regular file.
            const existing = fs.lstatSync(linkFile, {
                throwIfNoEntry: false
            });

            if (existing && !existing.isSymbolicLink()) {
                throw new Error(
                    "style.css already exists and is not a symbolic link"
                );
            }

            if (existing) {
                fs.unlinkSync(linkFile);
            }

            fs.symlinkSync(cssFile, linkFile);

            api.Stylesheets.addFile("style.css");
            api.Logger.info("Global custom CSS registered");
            api.Logger.info("CSS file: " + cssFile);
        } catch (error) {
            api.Logger.error("Unable to register custom CSS:", error);
        }
    },
};
