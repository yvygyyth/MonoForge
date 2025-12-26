import { FileAccessLevel } from '@zjasjs/types'

export type UploadFileParams = {
    file: File
    access_level?: FileAccessLevel
    name?: string
    hash?: string
}
