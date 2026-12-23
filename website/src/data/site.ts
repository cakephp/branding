import { getCollection } from 'astro:content';
import { catalogue } from './catalogue';

export const projects = async () => catalogue(await getCollection('projects'));
export const topics = async () =>
  (await getCollection('guidelines')).sort((a, b) => a.data.order - b.data.order);
export const url = (path = '') => import.meta.env.BASE_URL + path;
