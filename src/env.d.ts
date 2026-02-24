/// <reference path="../.astro/types.d.ts" />

declare namespace App {
  interface Locals {
    admin?: {
      id: number;
      username: string;
    };
  }
}
