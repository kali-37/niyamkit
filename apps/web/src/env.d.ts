// SPDX-License-Identifier: Apache-2.0
interface ImportMetaEnv {
  /** Address of the public code, set by the deploy workflow. */
  readonly VITE_REPOSITORY?: string;
  /** Address of a payroll service, if whoever runs this page wants to link to one. */
  readonly VITE_PAYROLL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
