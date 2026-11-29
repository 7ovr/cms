#!/usr/bin/env node
import { migrate } from "@/postgres/migrate";
import { databaseUrl } from "@/postgres/env";

await migrate(databaseUrl());
