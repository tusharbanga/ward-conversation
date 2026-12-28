import React from 'react'
const paths={
 mic:<><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></>,
 volume:<><path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></>,
 chat:<><path d="M20 11a8 8 0 0 1-8 8H5l1.5-4A8 8 0 1 1 20 11z"/><path d="M8 10h8m-8 4h5"/></>,
 shield:<><path d="M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5z"/><path d="m9 12 2 2 4-5"/></>,
 end:<><path d="M5 21V4m0 1c5-4 9 4 15 0v10c-6 4-10-4-15 0"/></>,
 person:<><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
 heart:<path d="M12 21 4 13C-2 6 7 1 12 8c5-7 14-2 8 5z"/>,
 send:<><path d="m3 3 19 9-19 9 4-9zM7 12h15"/></>,
 bulb:<><path d="M9 18h6m-5 3h4M8 15c0-3-3-4-3-8a7 7 0 0 1 14 0c0 4-3 5-3 8z"/></>,
 reset:<><path d="M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5"/></>,
}
export function Icon({name,size=20}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>}
export function Brand(){return <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="13" fill="#245a50"/><path d="M9 20h5l3-8 5 16 4-11 2 3h4" fill="none" stroke="#e5f1dc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg>}
