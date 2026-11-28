import { ipcMain, BrowserWindow } from 'electron'

ipcMain.handle("generate-pdf", async (event, html) => {
    const win = new BrowserWindow({
        show: false,
        webPreferences: {
            offscreen: true
        }
    });

    // Load HTML string into temporary window
    await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);

    // Wait for render
    await new Promise(r => setTimeout(r, 300));

    // Generate PDF
    const pdf = await win.webContents.printToPDF({
        printBackground: true,
        pageSize: 'A4',
        margin: { top: 10, bottom: 10, left: 10, right: 10 }
    });

    win.close();
    return pdf;
});
