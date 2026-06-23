import { describe, it, expect } from 'vitest';
import { AvgGradeTransform } from '../src/transforms/avgGrade.transform.js';

function runTransform(items) {
  return new Promise((resolve, reject) => {
    const transform = new AvgGradeTransform();
    const results = [];

    transform.on('data', (chunk) => results.push(chunk));
    transform.on('end', () => resolve(results));
    transform.on('error', reject);

    for (const item of items) {
      transform.write(item);
    }
    transform.end();
  });
}

describe('AvgGradeTransform', () => {
  it('computes average grade and strips grades field', async () => {
    const results = await runTransform([
      { id: 1, name: 'Ivan', grades: [4, 5, 3] },
    ]);

    expect(results).toHaveLength(1);
    expect(results[0]).toEqual({
      id: 1,
      name: 'Ivan',
      avgGrade: 4,
    });
    expect(results[0]).not.toHaveProperty('grades');
  });

  it('returns avgGrade 0 when grades is missing or not an array', async () => {
    const results = await runTransform([{ id: 2, name: 'NoGrades' }]);

    expect(results[0].avgGrade).toBe(0);
  });

  it('handles multiple chunks', async () => {
    const results = await runTransform([
      { id: 1, grades: [5, 5] },
      { id: 2, grades: [3, 3, 3] },
    ]);

    expect(results).toHaveLength(2);
    expect(results[0].avgGrade).toBe(5);
    expect(results[1].avgGrade).toBe(3);
  });
});
