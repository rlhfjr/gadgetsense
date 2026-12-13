import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { sanitySchemaTypes } from './src/sanity/schemaTypes';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() || '0pg3gnni';
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production';

export default defineConfig({
  name: 'gadgetsense',
  title: 'GadgetSense Studio',
  projectId,
  dataset,
  basePath: '/studio',
  plugins: [structureTool()],
  schema: {
    types: [...sanitySchemaTypes],
  },
});
