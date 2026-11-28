#!/usr/bin/env node
import { migrate } from "./migrate.js";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL before running migrations");
await migrate(url);
