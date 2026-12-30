import chromium from '@sparticuz/chromium'; import { chromium as pw } from 'playwright-core';
export const launch = async () => pw.launch({ executablePath: await chromium.executablePath(), headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'] });
