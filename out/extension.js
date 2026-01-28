"use strict";
// // The module 'vscode' contains the VS Code extensibility API
// // Import the module and reference it with the alias vscode in your code below
// import * as vscode from 'vscode';
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
// // This method is called when your extension is activated
// // Your extension is activated the very first time the command is executed
// export function activate(context: vscode.ExtensionContext) {
// 	// Use the console to output diagnostic information (console.log) and errors (console.error)
// 	// This line of code will only be executed once when your extension is activated
// 	console.log('Congratulations, your extension "random-file-actions" is now active!');
// 	// The command has been defined in the package.json file
// 	// Now provide the implementation of the command with registerCommand
// 	// The commandId parameter must match the command field in package.json
// 	const disposable = vscode.commands.registerCommand('random-file-actions.helloWorld', () => {
// 		// The code you place here will be executed every time your command is executed
// 		// Display a message box to the user
// 		vscode.window.showInformationMessage('Hello World from random-file-actions!');
// 	});
// 	context.subscriptions.push(disposable);
// }
// // This method is called when your extension is deactivated
// export function deactivate() {}
const vscode = __importStar(require("vscode"));
let automationInterval;
function activate(context) {
    console.log('Auto File Editor extension is active!');
    // Start Automation Command
    let startCommand = vscode.commands.registerCommand('random-file-actions.start', async () => {
        vscode.window.showInformationMessage('Auto File Editor Started!');
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
        if (!workspaceFolder) {
            vscode.window.showErrorMessage('No workspace folder open!');
            return;
        }
        // Find all editable files
        const files = await vscode.workspace.findFiles('**/*.{ts,js,jsx,tsx,html,css}');
        if (files.length === 0) {
            vscode.window.showErrorMessage('No files found!');
            return;
        }
        // Clear previous automation if exists
        if (automationInterval) {
            clearInterval(automationInterval);
            automationInterval = undefined;
        }
        automationInterval = setInterval(async () => {
            // Pick a random file
            const randomFile = files[Math.floor(Math.random() * files.length)];
            const doc = await vscode.workspace.openTextDocument(randomFile);
            const editor = await vscode.window.showTextDocument(doc);
            // Pick a random non-empty line
            const nonEmptyLines = [];
            for (let i = 0; i < doc.lineCount; i++) {
                if (doc.lineAt(i).text.trim() !== '')
                    nonEmptyLines.push(i);
            }
            if (nonEmptyLines.length === 0)
                return;
            const randomLine = nonEmptyLines[Math.floor(Math.random() * nonEmptyLines.length)];
            // Scroll to that line
            const range = new vscode.Range(randomLine, 0, randomLine, 0);
            editor.revealRange(range, vscode.TextEditorRevealType.InCenter);
            // Temporary edit (visible)
            const originalLine = doc.lineAt(randomLine).text;
            editor.edit(editBuilder => {
                editBuilder.replace(new vscode.Range(randomLine, 0, randomLine, originalLine.length), `// TEMP EDIT >>> ${originalLine}`);
            }).then(() => {
                // Revert after 5 seconds
                setTimeout(() => {
                    editor.edit(editBuilder => {
                        editBuilder.replace(new vscode.Range(randomLine, 0, randomLine, editor.document.lineAt(randomLine).text.length), originalLine);
                    });
                }, 5000);
            });
            console.log(`Edited and reverted line ${randomLine} in ${randomFile.fsPath}`);
        }, 5000); // every 5 seconds
        vscode.window.showInformationMessage('Automation is running! Use "Stop Auto File Editor" to stop.');
    });
    // Stop Automation Command
    let stopCommand = vscode.commands.registerCommand('random-file-actions.stop', () => {
        if (automationInterval) {
            clearInterval(automationInterval);
            automationInterval = undefined;
            vscode.window.showInformationMessage('Auto File Editor Stopped!');
        }
        else {
            vscode.window.showInformationMessage('Automation is not running.');
        }
    });
    context.subscriptions.push(startCommand, stopCommand);
}
function deactivate() {
    if (automationInterval)
        clearInterval(automationInterval);
}
//# sourceMappingURL=extension.js.map