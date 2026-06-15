import { Transform } from 'stream';

export class AvgGradeTransform extends Transform {
  constructor() {
    super({ objectMode: true });
  }

  _transform(chunk, encoding, callback) {
    const avg =
      Array.isArray(chunk.grades)
        ? chunk.grades.reduce((a, b) => a + b, 0) / chunk.grades.length
        : 0;

    const { grades, ...rest } = chunk;

    this.push({
      ...rest,
      avgGrade: avg,
    });

    callback();
  }
}