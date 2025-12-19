import type { FC, PropsWithChildren } from 'hono/jsx';

export const Layout: FC<PropsWithChildren> = ({ children }) => (
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <meta name="theme-color" content="#25D366" />
      <meta name="description" content="Convert any phone number to a WhatsApp chat link instantly" />
      <title>wa.me it all - WhatsApp Link Generator</title>
      <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💬</text></svg>" />
      <style>{styles}</style>
    </head>
    <body>
      {children}
    </body>
  </html>
);

const styles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: linear-gradient(135deg, #075E54 0%, #128C7E 100%);
    min-height: 100vh;
    padding: 16px;
  }

  .container {
    max-width: 480px;
    margin: 0 auto;
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 24px rgba(0,0,0,0.2);
    overflow: hidden;
  }

  .header {
    background: #25D366;
    color: white;
    padding: 20px;
    text-align: center;
  }

  .header h1 {
    font-size: 24px;
    font-weight: 600;
  }

  .header p {
    font-size: 14px;
    opacity: 0.9;
    margin-top: 4px;
  }

  .content {
    padding: 20px;
  }

  .input-group {
    margin-bottom: 16px;
  }

  .input-group label {
    display: block;
    font-size: 14px;
    font-weight: 500;
    color: #333;
    margin-bottom: 8px;
  }

  textarea, input {
    width: 100%;
    padding: 14px;
    font-size: 16px;
    border: 2px solid #e0e0e0;
    border-radius: 12px;
    transition: border-color 0.2s;
    -webkit-appearance: none;
  }

  textarea:focus, input:focus {
    outline: none;
    border-color: #25D366;
  }

  textarea {
    min-height: 100px;
    resize: vertical;
  }

  .status {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 500;
    margin-bottom: 16px;
  }

  .status-confident { background: #dcfce7; color: #166534; }
  .status-likely { background: #fef9c3; color: #854d0e; }
  .status-uncertain { background: #ffedd5; color: #9a3412; }
  .status-invalid { background: #fee2e2; color: #991b1b; }

  .result-box {
    background: #f8f9fa;
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 16px;
  }

  .result-link {
    font-family: monospace;
    font-size: 14px;
    word-break: break-all;
    color: #075E54;
    font-weight: 500;
  }

  .result-reason {
    font-size: 12px;
    color: #666;
    margin-top: 8px;
  }

  .btn {
    width: 100%;
    padding: 16px;
    font-size: 16px;
    font-weight: 600;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    transition: transform 0.1s, opacity 0.2s;
    margin-bottom: 12px;
  }

  .btn:active {
    transform: scale(0.98);
  }

  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-primary {
    background: #25D366;
    color: white;
  }

  .btn-secondary {
    background: #e0e0e0;
    color: #333;
  }

  .btn-row {
    display: flex;
    gap: 12px;
  }

  .btn-row .btn {
    flex: 1;
    margin-bottom: 0;
  }

  .alternates {
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid #e0e0e0;
  }

  .alternates h3 {
    font-size: 14px;
    color: #666;
    margin-bottom: 12px;
  }

  .alternate-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    background: #f8f9fa;
    border-radius: 8px;
    margin-bottom: 8px;
  }

  .alternate-item code {
    font-size: 13px;
    color: #075E54;
  }

  .alternate-item button {
    padding: 6px 12px;
    font-size: 13px;
    background: #25D366;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
  }

  .country-picker {
    margin-top: 16px;
    padding: 16px;
    background: #fff3cd;
    border-radius: 12px;
  }

  .country-picker label {
    display: block;
    font-size: 14px;
    font-weight: 500;
    margin-bottom: 8px;
  }

  .country-picker select {
    width: 100%;
    padding: 12px;
    font-size: 16px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    background: white;
  }

  .hidden { display: none !important; }

  .loading {
    opacity: 0.7;
    pointer-events: none;
  }

  @media (prefers-color-scheme: dark) {
    body { background: linear-gradient(135deg, #043832 0%, #064e45 100%); }
  }
`;
