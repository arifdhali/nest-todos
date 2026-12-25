import {
    Transform,
    plainToInstance,
    type TransformFnParams,
    type ClassConstructor
} from 'class-transformer';

export function parseJSON({ obj, key }: TransformFnParams): unknown {

    const value = obj[key];

    if (typeof value !== 'string') return value;

    try {
        return JSON.parse(value);
    } catch {
        return value;
    }
}

export function ParseJSONArray<T>(dto: ClassConstructor<T>) {

    return Transform((params) => {

        const parsed = parseJSON(params);

        if (!Array.isArray(parsed)) return parsed;

        return plainToInstance(dto, parsed);

    }, { toClassOnly: true });
}