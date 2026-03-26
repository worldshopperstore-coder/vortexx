const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'preview.html');
let html = fs.readFileSync(file, 'utf8');

// ─── SVG Icon Definitions (hidden sprite sheet) ───
const svgSprite = `
<!-- ═══════════════ SVG SPRITE SHEET ═══════════════ -->
<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
  <symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="currentColor"/></symbol>
  <symbol id="i-gamepad" viewBox="0 0 24 24"><path d="M6 9h2v2H6zm4-2h4v2h-4zm6 2h2v2h-2z" fill="currentColor"/><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12z" fill="currentColor"/></symbol>
  <symbol id="i-mic-studio" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" fill="currentColor"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" fill="currentColor"/></symbol>
  <symbol id="i-coffee" viewBox="0 0 24 24"><path d="M18.5 3H6c-1.1 0-2 .9-2 2v5.71c0 3.83 2.95 7.18 6.78 7.29 3.96.12 7.22-3.06 7.22-7V8h.5c1.93 0 3.5-1.57 3.5-3.5S20.43 3 18.5 3zM16 10c0 2.21-1.79 4-4 4s-4-1.79-4-4V5h8v5zm2.5-5H18V5h.5c.83 0 1.5.67 1.5 1.5S19.33 8 18.5 8zM4 19h16v2H4z" fill="currentColor"/></symbol>
  <symbol id="i-users" viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" fill="currentColor"/></symbol>
  <symbol id="i-swords" viewBox="0 0 24 24"><path d="M6.2 2L2 6.2l1.4 1.4L4 7l3.5 3.5-1.4 1.4 1.4 1.4 1.4-1.4 2.1 2.1-3.5 3.5-1-1-1.4 1.4L9.8 22l4.2-4.2-1.4-1.4-1-1 3.5-3.5 2.1 2.1 1.4-1.4-1.4-1.4 1.4-1.4L13.5 7 17 3.5l-.6.6L17.8 2.7 14.2 2l-1.4 1.4L11.5 4.8 7.6 3.4 6.2 2z" fill="currentColor"/></symbol>
  <symbol id="i-party" viewBox="0 0 24 24"><path d="M2 22l1-3.3c.1-.3.3-.5.5-.7l9.1-9.1c.4.6.9 1.1 1.4 1.4l-9.1 9.1c-.2.2-.4.4-.7.5L2 22zm20-9l-4.5-4.5c-.4-.4-1-.4-1.4 0l-.7.7 5.6 5.6.7-.7c.5-.5.5-1.1.3-1.6zM15.6 4.3c-.4-.4-1-.4-1.4 0l-.7.7 5.6 5.6.7-.7c.4-.4.4-1 0-1.4L15.6 4.3zM9 16c0-.6-.4-1-1-1s-1 .4-1 1 .4 1 1 1 1-.4 1-1zm4-5c0-.6-.4-1-1-1s-1 .4-1 1 .4 1 1 1 1-.4 1-1z" fill="currentColor"/></symbol>
  <symbol id="i-music" viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" fill="currentColor"/></symbol>
  <symbol id="i-sparkles" viewBox="0 0 24 24"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" fill="currentColor"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11V11.99z" fill="currentColor"/></symbol>
  <symbol id="i-store" viewBox="0 0 24 24"><path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z" fill="currentColor"/></symbol>
  <symbol id="i-chart" viewBox="0 0 24 24"><path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z" fill="currentColor"/></symbol>
  <symbol id="i-volume" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" fill="currentColor"/></symbol>
  <symbol id="i-mic" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" fill="currentColor"/></symbol>
  <symbol id="i-headphones" viewBox="0 0 24 24"><path d="M12 3c-4.97 0-9 4.03-9 9v7c0 1.1.9 2 2 2h4v-8H5v-1c0-3.87 3.13-7 7-7s7 3.13 7 7v1h-4v8h4c1.1 0 2-.9 2-2v-7c0-4.97-4.03-9-9-9z" fill="currentColor"/></symbol>
  <symbol id="i-gear" viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.63-.07.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" fill="currentColor"/></symbol>
  <symbol id="i-rocket" viewBox="0 0 24 24"><path d="M12 2.5s-5 5-5 11.5c0 2 .5 3.5 1 4.5l4-2 4 2c.5-1 1-2.5 1-4.5 0-6.5-5-11.5-5-11.5zm0 13c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM7 22l2-3.5-2-1-.5 4.5zm10 0l-.5-4.5-2 1L16.5 22z" fill="currentColor"/></symbol>
  <symbol id="i-fire" viewBox="0 0 24 24"><path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z" fill="currentColor"/></symbol>
  <symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/></symbol>
  <symbol id="i-diamond" viewBox="0 0 24 24"><path d="M19 3H5L2 9l10 12L22 9l-3-6zM9.62 8l1.5-3h1.76l1.5 3H9.62zM11 10v6.68L5.44 10H11zm2 0h5.56L13 16.68V10zm6.26-2h-2.65l-1.5-3h2.65l1.5 3zM6.24 5h2.65l-1.5 3H4.74l1.5-3z" fill="currentColor"/></symbol>
  <symbol id="i-trophy" viewBox="0 0 24 24"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" fill="currentColor"/></symbol>
  <symbol id="i-wave" viewBox="0 0 24 24"><path d="M23 17c0 3.31-2.69 6-6 6v-2c2.21 0 4-1.79 4-4h2zM1 7c0-3.31 2.69-6 6-6v2C4.79 3 3 4.79 3 7H1zm8.37-4.83A1.74 1.74 0 0 1 12 3.74V11l5.24 3.03-.49.86-5.75-3.32V3.74c0-.46-.18-.88-.5-1.2l-.13-.13zM12 22c5.52 0 10-4.48 10-10S17.52 2 12 2 2 6.48 2 12s4.48 10 10 10zm0-18c4.42 0 8 3.58 8 8s-3.58 8-8 8-8-3.58-8-8 3.58-8 8-8z" fill="currentColor"/></symbol>
  <symbol id="i-crown" viewBox="0 0 24 24"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z" fill="currentColor"/></symbol>
  <symbol id="i-compass" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5.5-2.5l7.51-3.49L17.5 6.5 9.99 9.99 6.5 17.5zm5.5-6.6c.61 0 1.1.49 1.1 1.1s-.49 1.1-1.1 1.1-1.1-.49-1.1-1.1.49-1.1 1.1-1.1z" fill="currentColor"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z" fill="currentColor"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="currentColor"/></symbol>
  <symbol id="i-globe" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" fill="currentColor"/></symbol>
  <symbol id="i-twitter" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" fill="currentColor"/></symbol>
  <symbol id="i-tv" viewBox="0 0 24 24"><path d="M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z" fill="currentColor"/></symbol>
  <symbol id="i-camera" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" fill="currentColor"/></symbol>
  <symbol id="i-moon" viewBox="0 0 24 24"><path d="M9.37 5.51c-.18.64-.27 1.31-.27 1.99 0 4.08 3.32 7.4 7.4 7.4.68 0 1.35-.09 1.99-.27C17.45 17.19 14.93 19 12 19c-3.86 0-7-3.14-7-7 0-2.93 1.81-5.45 4.37-6.49zM12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z" fill="currentColor"/></symbol>
  <symbol id="i-galaxy" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="currentColor"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/><circle cx="16" cy="16" r="1" fill="currentColor"/><circle cx="14" cy="7" r="0.8" fill="currentColor"/><circle cx="7" cy="15" r="1.2" fill="currentColor"/><circle cx="17" cy="10" r="0.6" fill="currentColor"/></symbol>
  <symbol id="i-star" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="currentColor"/></symbol>
  <symbol id="i-tag" viewBox="0 0 24 24"><path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z" fill="currentColor"/></symbol>
  <symbol id="i-send" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="currentColor"/></symbol>
  <symbol id="i-clipboard" viewBox="0 0 24 24"><path d="M19 2h-4.18C14.4.84 13.3 0 12 0c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm7 18H5V4h2v3h10V4h2v16z" fill="currentColor"/></symbol>
  <symbol id="i-scales" viewBox="0 0 24 24"><path d="M12 3c-.55 0-1 .45-1 1v.09C7.52 4.56 5 7.3 5 10.68L5 17H3v2h8v-2H9v-2h6v2h-2v2h8v-2h-2v-6.32c0-3.38-2.52-6.12-6-6.59V4c0-.55-.45-1-1-1zm-5 7.68c0-2.55 1.92-4.68 4.5-5.13v5.58l-3.18 2.23A5.57 5.57 0 017 10.68zm5.5-5.13c2.58.45 4.5 2.58 4.5 5.13 0 1.15-.35 2.25-.98 3.18l-3.52-2.48V5.55z" fill="currentColor"/></symbol>
  <symbol id="i-scroll" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z" fill="currentColor"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" fill="currentColor"/></symbol>
  <symbol id="i-check-circle" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/></symbol>
  <symbol id="i-megaphone" viewBox="0 0 24 24"><path d="M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1l5 3V6L5 9H4zm11.5 3c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z" fill="currentColor"/></symbol>
  <symbol id="i-money" viewBox="0 0 24 24"><path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z" fill="currentColor"/></symbol>
  <symbol id="i-flag" viewBox="0 0 24 24"><path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z" fill="currentColor"/></symbol>
  <symbol id="i-home" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="currentColor"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/></symbol>
  <symbol id="i-attach" viewBox="0 0 24 24"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z" fill="currentColor"/></symbol>
  <symbol id="i-more" viewBox="0 0 24 24"><circle cx="12" cy="12" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="12" r="2"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="currentColor"/></symbol>
  <symbol id="i-arrow-right" viewBox="0 0 24 24"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z" fill="currentColor"/></symbol>
  <symbol id="i-reply" viewBox="0 0 24 24"><path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z" fill="currentColor"/></symbol>
  <symbol id="i-heart-purple" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/></symbol>
  <symbol id="i-spotify" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 14.36c-.2.3-.55.39-.86.2-2.35-1.43-5.3-1.76-8.78-.96-.33.08-.67-.13-.75-.47-.08-.33.13-.67.47-.75 3.81-.87 7.08-.5 9.72 1.11.3.18.39.56.2.87zm1.23-2.71c-.24.38-.74.49-1.12.25-2.69-1.65-6.78-2.13-9.96-1.17-.42.13-.86-.11-.99-.53-.13-.42.11-.86.53-.99 3.63-1.1 8.13-.57 11.24 1.33.38.24.49.74.3 1.11zm.1-2.82c-3.22-1.91-8.54-2.09-11.62-1.16-.49.15-1.01-.13-1.16-.62-.15-.49.13-1.01.62-1.16 3.53-1.07 9.4-.86 13.12 1.34.45.27.6.85.33 1.3-.27.44-.85.58-1.29.3z" fill="currentColor"/></symbol>
  <symbol id="i-diamond-blue" viewBox="0 0 24 24"><path d="M12 2l-5.5 9L12 22l5.5-11L12 2z" fill="currentColor"/></symbol>
</svg>
`;

// Helper to generate inline SVG reference
function icon(id, cls = '') {
  const extra = cls ? ` ${cls}` : '';
  return `<svg class="i${extra}"><use href="#${id}"/></svg>`;
}

// ─── Replacement Map ───
// We'll do replacements in order of specificity (longer matches first)
const replacements = [
  // Nav logo
  ['⚡ VORTEX', `${icon('i-bolt','i-md')} VORTEX`],
  // Hero badge  
  ['⚡ BETA', `${icon('i-bolt','i-sm')} BETA`],
  // Premium header
  ['⚡ Vortex Premium', `${icon('i-bolt','i-md')} Vortex Premium`],

  // Feature card icons (standalone div contents)
  ['>🎮</div>', `>${icon('i-gamepad','i-feat')}</div>`],
  ['>🎙️</div>', `>${icon('i-mic-studio','i-feat')}</div>`],
  ['>✨</div>', `>${icon('i-sparkles','i-feat')}</div>`],
  ['>🛡️</div>', `>${icon('i-shield','i-feat')}</div>`],
  ['>🏪</div>', `>${icon('i-store','i-feat')}</div>`],
  ['>📊</div>', `>${icon('i-chart','i-feat')}</div>`],

  // Voice room titles
  ['🔊 ☕ Chill Oda', `${icon('i-volume','i-sm')} ${icon('i-coffee','i-sm')} Chill Oda`],
  ['🔊 ⚔️ Ranked Duo', `${icon('i-volume','i-sm')} ${icon('i-swords','i-sm')} Ranked Duo`],
  ['🔊 🎉 Party Time', `${icon('i-volume','i-sm')} ${icon('i-party','i-sm')} Party Time`],

  // User panel controls
  ['>🎤</button>', `>${icon('i-mic','i-sm')}</button>`],
  ['>🎧</button>', `>${icon('i-headphones','i-sm')}</button>`],
  ['>⚙</button>', `>${icon('i-gear','i-sm')}</button>`],

  // Server sidebar - gamepad icon instead of emoji
  ['">🎮</div>', `">${icon('i-gamepad','i-md')}</div>`],
  // Compass/discovery
  ['">🧭</div>', `">${icon('i-compass','i-md')}</div>`],

  // Chat reactions
  ['🔥 <span class="r-count">12</span>', `${icon('i-fire','i-sm')} <span class="r-count">12</span>`],
  ['🚀 <span class="r-count">8</span>', `${icon('i-rocket','i-sm')} <span class="r-count">8</span>`],
  ['💜 <span class="r-count">5</span>', `${icon('i-heart-purple','i-sm')} <span class="r-count">5</span>`],
  ['👋 <span class="r-count">3</span>', `${icon('i-wave','i-sm')} <span class="r-count">3</span>`],

  // Message content inline
  ['yayında 🚀', `yayında ${icon('i-rocket','i-sm')}`],
  ['favorim 💎', `favorim ${icon('i-diamond','i-sm')}`],
  ['güzel! 🏆', `güzel! ${icon('i-trophy','i-sm')}`],
  ['arıyorum ⚔️', `arıyorum ${icon('i-swords','i-sm')}`],
  ['takılıyorum 🎵', `takılıyorum ${icon('i-music','i-sm')}`],
  ['Hoş geldin! 🎉', `Hoş geldin! ${icon('i-party','i-sm')}`],

  // Bot message gaming prefix
  ['>🎮 <strong>Ahmet</strong>', `>${icon('i-gamepad','i-sm')} <strong>Ahmet</strong>`],

  // Member game activities
  ['>🎮 Coding</div>', `>${icon('i-gamepad','i-sm')} Coding</div>`],
  ['>🎮 Valorant</div>', `>${icon('i-gamepad','i-sm')} Valorant</div>`],
  ['>🎮 Valorant — Ranked</div>', `>${icon('i-gamepad','i-sm')} Valorant — Ranked</div>`],
  ['>🎵 Spotify dinliyor</div>', `>${icon('i-spotify','i-sm')} Spotify dinliyor</div>`],
  ['>🎮 Genshin Impact</div>', `>${icon('i-gamepad','i-sm')} Genshin Impact</div>`],

  // Member badges - crown
  ['>👑</div>', `>${icon('i-crown','i-sm')}</div>`],

  // Friends header
  ['👥 Arkadaşlar', `${icon('i-users','i-md')} Arkadaşlar`],

  // Friend activities
  ['>🎮 Valorant oynuyor</div>', `>${icon('i-gamepad','i-sm')} Valorant oynuyor</div>`],
  ['>🎵 Spotify dinliyor</div>', `>${icon('i-spotify','i-sm')} Spotify dinliyor</div>`],
  ['>🎮 Genshin Impact oynuyor</div>', `>${icon('i-gamepad','i-sm')} Genshin Impact oynuyor</div>`],

  // Friend action buttons
  ['>💬</button>', `>${icon('i-chat','i-sm')}</button>`],
  ['>📞</button>', `>${icon('i-phone','i-sm')}</button>`],
  ['>⋯</button>', `>${icon('i-more','i-sm')}</button>`],

  // Profile bios
  ['🎮✨', `${icon('i-gamepad','i-sm')}${icon('i-sparkles','i-sm')}`],
  ['🔷 <br>', `${icon('i-diamond-blue','i-sm')} <br>`],
  ['= ❤️', `= ${icon('i-heart','i-sm')}`],

  // Profile badges - crown in badge
  ['>👑</span>', `>${icon('i-crown','i-sm')}</span>`],

  // Social links
  ['>🎵</div>\n          <div class="social-link">📺</div>\n          <div class="social-link">🐦</div>\n          <div class="social-link">📷</div>',
   `>${icon('i-music','i-sm')}</div>\n          <div class="social-link">${icon('i-tv','i-sm')}</div>\n          <div class="social-link">${icon('i-twitter','i-sm')}</div>\n          <div class="social-link">${icon('i-camera','i-sm')}</div>`],
  ['>🌐</div>\n          <div class="social-link">🐦</div>\n          <div class="social-link">📺</div>\n          <div class="social-link">🎮</div>\n          <div class="social-link">📷</div>',
   `>${icon('i-globe','i-sm')}</div>\n          <div class="social-link">${icon('i-twitter','i-sm')}</div>\n          <div class="social-link">${icon('i-tv','i-sm')}</div>\n          <div class="social-link">${icon('i-gamepad','i-sm')}</div>\n          <div class="social-link">${icon('i-camera','i-sm')}</div>`],

  // Showcase items
  ['font-size:20px">🏆</div>', `font-size:20px">${icon('i-trophy','i-lg')}</div>`],
  ['font-size:20px">⚡</div>', `font-size:20px">${icon('i-bolt','i-lg')}</div>`],
  ['font-size:20px">💎</div>', `font-size:20px">${icon('i-diamond','i-lg')}</div>`],
  ['font-size:20px">🔥</div>', `font-size:20px">${icon('i-fire','i-lg')}</div>`],

  // Cosmetic shop items
  ['>🔥</div>\n            <span class="c-rarity-tag legendary">', `>${icon('i-fire','i-2xl')}</div>\n            <span class="c-rarity-tag legendary">`],
  ['>💜</div>\n            <span class="c-rarity-tag epic">EPIC', `>${icon('i-heart-purple','i-2xl')}</div>\n            <span class="c-rarity-tag epic">EPIC`],
  ['>🌙</div>\n            <span class="c-rarity-tag epic">EPIC', `>${icon('i-moon','i-2xl')}</div>\n            <span class="c-rarity-tag epic">EPIC`],
  ['>💎</div>\n            <span class="c-rarity-tag rare">', `>${icon('i-diamond','i-2xl')}</div>\n            <span class="c-rarity-tag rare">`],
  ['>✨</div>\n            <span class="c-rarity-tag rare">', `>${icon('i-sparkles','i-2xl')}</div>\n            <span class="c-rarity-tag rare">`],
  ['>🏷️</div>', `>${icon('i-tag','i-2xl')}</div>`],
  ['>🌌</div>', `>${icon('i-galaxy','i-2xl')}</div>`],
  ['>⭐</div>', `>${icon('i-star','i-2xl')}</div>`],

  // Shop header sparkles
  ['✨ <span class="text-gradient-aurora">', `${icon('i-sparkles','i-md')} <span class="text-gradient-aurora">`],

  // Send button
  ['>➤</button>', `>${icon('i-send','i-sm')}</button>`],
  // Attach button
  ['>+</button>\n          <input', `>${icon('i-attach','i-sm')}</button>\n          <input`],

  // Admin shield
  ['>🛡</div>', `>${icon('i-shield','i-md')}</div>`],

  // Admin nav items
  ['">📊</span> Dashboard', `">${icon('i-chart','i-sm')}</span> Dashboard`],
  ['">👥</span> Kullanıcılar', `">${icon('i-users','i-sm')}</span> Kullanıcılar`],
  ['">🏠</span> Sunucular', `">${icon('i-home','i-sm')}</span> Sunucular`],
  ['">📋</span> Raporlar', `">${icon('i-clipboard','i-sm')}</span> Raporlar`],
  ['">⚖️</span> Moderasyon', `">${icon('i-scales','i-sm')}</span> Moderasyon`],
  ['">📜</span> Audit Log', `">${icon('i-scroll','i-sm')}</span> Audit Log`],
  ['">🔍</span> İçerik İnceleme', `">${icon('i-search','i-sm')}</span> İçerik İnceleme`],
  ['">✅</span> Verification', `">${icon('i-check-circle','i-sm')}</span> Verification`],
  ['">📢</span> İtirazlar', `">${icon('i-megaphone','i-sm')}</span> İtirazlar`],
  ['">💰</span> Ödeme', `">${icon('i-money','i-sm')}</span> Ödeme`],
  ['">🚩</span> Abuse', `">${icon('i-flag','i-sm')}</span> Abuse`],
  ['">⚙️</span> Ayarlar', `">${icon('i-gear','i-sm')}</span> Ayarlar`],

  // Admin dashboard title
  ['>📊 Dashboard</h3>', `>${icon('i-chart','i-md')} Dashboard</h3>`],

  // Feature card text with inline emojis
  ['Chill ☕, Duo 👥, Ranked ⚔️, Party 🎉, Music 🎵', `Chill, Duo, Ranked, Party, Music`],
];

// Apply all replacements
for (const [find, replace] of replacements) {
  html = html.replace(find, replace);
}

// Inject SVG sprite right after <body>
html = html.replace('<body>\n', `<body>\n${svgSprite}\n`);

fs.writeFileSync(file, html, 'utf8');
console.log('Done! All emojis replaced with SVG icons.');
console.log('SVG sprite with', svgSprite.match(/<symbol/g).length, 'icon definitions injected.');
