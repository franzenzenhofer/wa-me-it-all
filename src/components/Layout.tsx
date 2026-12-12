import type { FC, PropsWithChildren } from 'hono/jsx';
import { raw } from 'hono/html';

export const Layout: FC<PropsWithChildren> = ({ children }) => (
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
      <meta name="theme-color" content="#25D366" />
      <meta name="description" content="Convert any phone number to a WhatsApp chat link instantly" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      <meta name="apple-mobile-web-app-title" content="wa.me it all" />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://wa-me-it-all.franzai.com/" />
      <meta property="og:title" content="wa.me it all - Nano Banana Pro" />
      <meta property="og:description" content="Convert any phone number to a WhatsApp chat link instantly" />
      <meta property="og:image" content="https://wa-me-it-all.franzai.com/og-image.jpg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content="https://wa-me-it-all.franzai.com/" />
      <meta name="twitter:title" content="wa.me it all - Nano Banana Pro" />
      <meta name="twitter:description" content="Convert any phone number to a WhatsApp chat link instantly" />
      <meta name="twitter:image" content="https://wa-me-it-all.franzai.com/og-image.jpg" />

      <title>wa.me it all - WhatsApp Link Generator</title>
      <link rel="icon" href="/favicon.ico" type="image/svg+xml" />
      <link rel="manifest" href="/manifest.json" />
      <link rel="apple-touch-icon" href="/icon-192.png" />
      {raw(`<style>${styles}</style>`)}
    </head>
    <body>
      {children}
      {raw(`<script>${serviceWorkerScript}</script>`)}
    </body>
  </html>
);

const styles = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

html{
  -webkit-text-size-adjust:100%;
  -webkit-tap-highlight-color:transparent;
}

body{
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif,"Apple Color Emoji","Segoe UI Emoji";
  font-size:16px;
  line-height:1.5;
  color:#1a1a1a;
  background:#fff;
  min-height:100vh;
  min-height:100dvh;
}

.container{
  max-width:600px;
  margin:0 auto;
}

.header{
  background:#25D366;
  color:#fff;
  padding:20px 16px;
  padding-top:calc(env(safe-area-inset-top,0px) + 20px);
  text-align:center;
}

.header h1{
  font-size:22px;
  font-weight:600;
  letter-spacing:-0.02em;
}

.header h1 a,
.header h1 a:visited,
.header h1 a:hover,
.header h1 a:active{
  color:#fff;
  text-decoration:underline !important;
}

.header p{
  font-size:14px;
  opacity:0.9;
  margin-top:4px;
}

.content{
  padding:16px;
  padding-bottom:calc(env(safe-area-inset-bottom,0px) + 24px);
}

.input-group{
  margin-bottom:16px;
}

.input-group label{
  display:block;
  font-size:14px;
  font-weight:600;
  color:#374151;
  margin-bottom:8px;
}

textarea,
input[type="text"],
input:not([type]),
select{
  display:block;
  width:100%;
  padding:14px 16px;
  font-size:16px;
  font-family:inherit;
  line-height:1.5;
  color:#1f2937;
  background-color:#fff;
  border:2px solid #d1d5db;
  border-radius:12px;
  -webkit-appearance:none;
  -moz-appearance:none;
  appearance:none;
  transition:border-color 0.15s,box-shadow 0.15s;
}

textarea::placeholder,
input::placeholder{
  color:#9ca3af;
  opacity:1;
}

textarea:focus,
input:focus,
select:focus{
  outline:none;
  border-color:#25D366;
  box-shadow:0 0 0 3px rgba(37,211,102,0.2);
}

textarea{
  min-height:100px;
  resize:vertical;
  field-sizing:content;
}

.feedback-section{
  display:flex;
  align-items:center;
  gap:12px;
  padding:14px 16px;
  border-radius:12px;
  margin-bottom:16px;
  background:#f3f4f6;
  border:2px solid #e5e7eb;
}

.feedback-icon{
  font-size:20px;
  flex-shrink:0;
  text-align:center;
}

.feedback-icon:empty{
  display:none;
}

.feedback-text{
  font-size:14px;
  font-weight:500;
  color:#4b5563;
  line-height:1.4;
}

.feedback-info{background:#f3f4f6;border-color:#e5e7eb}
.feedback-info .feedback-text{color:#4b5563}

.feedback-success{background:#dcfce7;border-color:#86efac}
.feedback-success .feedback-text{color:#166534}

.feedback-warning{background:#fef3c7;border-color:#fcd34d}
.feedback-warning .feedback-text{color:#92400e}

.feedback-error{background:#fee2e2;border-color:#fca5a5}
.feedback-error .feedback-text{color:#991b1b}

.result-section{
  transition:opacity 0.2s;
}

.result-section.disabled{
  opacity:0.5;
  pointer-events:none;
}

.result-box{
  background:#dcf8c6;
  border-radius:12px;
  padding:16px;
  margin-bottom:16px;
  border:2px solid #25D366;
}

.result-label{
  display:flex;
  align-items:center;
  gap:8px;
  font-size:18px;
  font-weight:700;
  color:#075E54;
  margin-bottom:8px;
}

.result-label .icon{
  width:24px;
  height:24px;
  flex-shrink:0;
}

.result-link{
  display:block;
  font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;
  font-size:14px;
  word-break:break-all;
  color:#075E54;
  font-weight:500;
  text-decoration:underline;
}

.result-link:hover{
  color:#128C7E;
}

.result-reason{
  font-size:12px;
  color:#6b7280;
  margin-top:6px;
}

.btn{
  display:block;
  width:100%;
  padding:16px 20px;
  font-size:16px;
  font-weight:600;
  font-family:inherit;
  text-align:center;
  border:none;
  border-radius:12px;
  cursor:pointer;
  transition:transform 0.1s,background-color 0.15s;
  margin-bottom:12px;
  -webkit-tap-highlight-color:transparent;
}

.btn:active:not(:disabled){
  transform:scale(0.98);
}

.btn:disabled{
  opacity:0.4;
  cursor:not-allowed;
  background:#d1d5db !important;
  color:#6b7280 !important;
}

.btn-primary{
  background:#25D366;
  color:#fff;
}

.btn-secondary{
  background:#e5e7eb;
  color:#374151;
}

.btn-small{
  width:auto;
  padding:10px 16px;
  font-size:14px;
  margin:0;
}

.btn-row{
  display:flex;
  gap:12px;
}

.btn-row .btn{
  flex:1;
  margin-bottom:0;
}

.country-picker{
  margin-top:20px;
  padding:16px;
  background:#f9fafb;
  border-radius:12px;
  border:2px solid #e5e7eb;
}

.country-picker.highlight{
  background:#fef3c7;
  border-color:#f59e0b;
}

.country-picker label{
  display:block;
  font-size:14px;
  font-weight:600;
  margin-bottom:8px;
  color:#374151;
}

.country-picker select{
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%236b7280' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10z'/%3E%3C/svg%3E");
  background-repeat:no-repeat;
  background-position:right 12px center;
  padding-right:40px;
}

.country-hint{
  font-size:12px;
  color:#6b7280;
  margin-top:8px;
}

.alternates-section{
  margin-top:20px;
  padding-top:20px;
  border-top:2px solid #e5e7eb;
}

.alternates-section h3{
  font-size:14px;
  color:#6b7280;
  margin-bottom:12px;
  font-weight:600;
}

.alternates-list{
  display:flex;
  flex-direction:column;
  gap:8px;
}

.no-alternates{
  font-size:13px;
  color:#9ca3af;
  padding:12px;
  text-align:center;
  background:#f9fafb;
  border-radius:8px;
}

.alternate-item{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:12px;
  background:#f9fafb;
  border-radius:8px;
  gap:12px;
}

.alternate-info{
  flex:1;
  min-width:0;
}

.alternate-item code{
  font-size:13px;
  color:#075E54;
  display:block;
  word-break:break-all;
  font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;
}

.alternate-reason{
  font-size:11px;
  color:#9ca3af;
  display:block;
  margin-top:4px;
}

.messengers-section{
  margin-top:20px;
  padding-top:20px;
  border-top:2px solid #e5e7eb;
}

.messengers-section h3{
  font-size:14px;
  color:#6b7280;
  margin-bottom:12px;
  font-weight:600;
}

.messengers-list{
  display:flex;
  flex-direction:column;
  gap:10px;
}

.messenger-item{
  background:#f9fafb;
  border-radius:12px;
  padding:14px 16px;
  border:2px solid #e5e7eb;
}

.messenger-label{
  display:flex;
  align-items:center;
  gap:8px;
  font-size:16px;
  font-weight:600;
  color:#374151;
  margin-bottom:6px;
}

.messenger-label .icon{
  width:20px;
  height:20px;
  flex-shrink:0;
}

.messenger-url{
  font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;
  font-size:14px;
  word-break:break-all;
  color:#075E54;
  font-weight:500;
  text-decoration:underline;
}

.messenger-url:hover{
  color:#128C7E;
}

.hidden{display:none !important}

@media(prefers-reduced-motion:reduce){
  *{transition:none !important}
}
`;

const serviceWorkerScript = `
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('/sw.js').catch(function(){});
}
`;
