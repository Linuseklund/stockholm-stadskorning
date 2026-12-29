const paths={
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 camera:'<rect x="2.5" y="6" width="13.5" height="12" rx="2.3"/><path d="m16 10 5.5-3v10L16 14Z"/>',
 muted:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM16 10l5 5m0-5-5 5"/>',
 volume:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 settings:'<path d="m10 2-.7 2.45-2 .95-2.45-.48-2 3.45 1.65 1.9v3.46l-1.65 1.9 2 3.45 2.45-.48 2 .95L10 22h4l.7-2.45 2-.95 2.45.48 2-3.45-1.65-1.9v-3.46l1.65-1.9-2-3.45-2.45.48-2-.95L14 2z"/><circle cx="12" cy="12" r="3.3"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 expand:'<path d="M14 4h6v6m0-6-6 6M4 14v6h6m-6 0 6-6"/>',
 flag:'<path d="M5 22V4c5-5 9 4 15-1v11c-6 5-10-4-15 1"/>',
 timer:'<path d="M10 2h4m-2 4V3m6 5 2-2m-8 4v4l3 1"/><circle cx="12" cy="14" r="8"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 warn:'<path d="M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3ZM12 10v4m0 3v.2"/>',
 arrow:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
 play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>',
 reset:'<path d="M3 11a9 9 0 1 1 2.4 7M3 4v7h7"/>',
 book:'<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/>',
 map:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15m8-12v15"/>'
}
export const icon=(name,size=21)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
