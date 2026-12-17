import { createStore, set, values } from 'idb-keyval';
import { campaigns } from './campaigns';

// The fallback is the public browser key for these examples on polotno.com.
// Set VITE_POLOTNO_KEY to your own browser key when running your copy.
export const key = import.meta.env.VITE_POLOTNO_KEY || 'nFA5H9elEytDyPyvKL7T';

const projects = createStore('northline-projects', 'projects');
const assets = createStore('northline-assets', 'assets');
const newest = (a, b) => (b.modified || 0) - (a.modified || 0);

export async function listProjects() {
  const all = new Map(campaigns.map((project) => [project.id, project]));
  for (const project of await values(projects)) all.set(project.id, project);
  return [...all.values()].sort(newest);
}

export function saveProject(project) {
  return set(project.id, { ...project, modified: Date.now() }, projects);
}

export async function listUploads() {
  return (await values(assets)).sort(newest);
}

export function saveUpload(asset) {
  return set(crypto.randomUUID(), { ...asset, modified: Date.now() }, assets);
}
