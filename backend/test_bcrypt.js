import bcrypt from 'bcryptjs';
import { performance } from 'perf_hooks';

async function test() {
    const start = performance.now();
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('password123', salt);
    const end = performance.now();
    console.log(`Bcrypt hash took ${end - start}ms`);
}

test();
