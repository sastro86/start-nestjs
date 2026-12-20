import { HttpStatus } from '@nestjs/common';

interface MappedDbError {
    status: number;
    message: string;
}

interface DriverErrorLike {
    code?: string;
    errno?: number;
    sqlMessage?: string;
    message?: string;
    cause?: DriverErrorLike;
    driverError?: DriverErrorLike;
}

function extractDriverError(error: unknown): DriverErrorLike | null {
    if (typeof error !== 'object' || error === null) {
        return null;
    }

    const candidate = error as DriverErrorLike;
    const nested = candidate.driverError ?? candidate.cause;

    if (nested && (nested.code || nested.errno || nested.driverError || nested.cause)) {
        return extractDriverError(nested);
    }

    return candidate;
}

export function mapMysqlError(exception: unknown): MappedDbError | null {
    const driverErr = extractDriverError(exception);
    if (!driverErr) {
        return null;
    }

    const code = driverErr.code;
    const errno = driverErr.errno;

    // Duplikat UNIQUE / PRIMARY KEY
    if (code === 'ER_DUP_ENTRY' || errno === 1062) {
        return {
            status: HttpStatus.CONFLICT,
            message: 'Data duplikat: nilai unik sudah terdaftar di database.',
        };
    }

    // Pelanggaran foreign key (opsional, berguna saat relasi gudang/item aktif)
    if (code === 'ER_NO_REFERENCED_ROW_2' || errno === 1452) {
        return {
            status: HttpStatus.BAD_REQUEST,
            message: 'Referensi data terkait tidak ditemukan.',
        };
    }

    if (code === 'ER_ROW_IS_REFERENCED_2' || errno === 1451) {
        return {
            status: HttpStatus.CONFLICT,
            message: 'Data tidak dapat dihapus karena masih digunakan oleh data lain.',
        };
    }

    return null;
}