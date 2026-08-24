import { supabase } from '@/lib/supabase'
import * as FileSystem from 'expo-file-system'
import { useCallback, useEffect, useMemo, useState } from 'react'

type UploadFileErrorCode =
  | 'file-too-large'
  | 'file-invalid-type'
  | 'too-many-files'
  | 'duplicate-file'
  | 'file-read-failed'

type UploadFileError = {
  code: UploadFileErrorCode
  message: string
}

export type SupabaseUploadFile = {
  uri: string
  name?: string
  type?: string
  size?: number
  fileName?: string
  fileSize?: number
  mimeType?: string
}

interface FileWithPreview {
  uri: string
  name: string
  type?: string
  size?: number
  preview: string
  errors: UploadFileError[]
}

type UseSupabaseUploadOptions = {
  /**
   * Name of bucket to upload files to in your Supabase project
   */
  bucketName: string
  /**
   * Folder to upload files to in the specified bucket within your Supabase project.
   *
   * Defaults to uploading files to the root of the bucket
   *
   * e.g If specified path is `test`, your file will be uploaded as `test/file_name`
   */
  path?: string
  /**
   * Allowed MIME types for each file upload (e.g `image/png`, `text/html`, etc). Wildcards are also supported (e.g `image/*`).
   *
   * Defaults to allowing uploading of all MIME types.
   */
  allowedMimeTypes?: string[]
  /**
   * Maximum upload size of each file allowed in bytes. (e.g 1000 bytes = 1 KB)
   */
  maxFileSize?: number
  /**
   * Maximum number of files allowed per upload.
   */
  maxFiles?: number
  /**
   * The number of seconds the asset is cached in the browser and in the Supabase CDN.
   *
   * This is set in the Cache-Control: max-age=<seconds> header. Defaults to 3600 seconds.
   */
  cacheControl?: number
  /**
   * When set to true, the file is overwritten if it exists.
   *
   * When set to false, an error is thrown if the object already exists. Defaults to `false`
   */
  upsert?: boolean
}

type UseSupabaseUploadReturn = ReturnType<typeof useSupabaseUpload>

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  heic: 'image/heic',
  heif: 'image/heif',
  pdf: 'application/pdf',
  txt: 'text/plain',
  csv: 'text/csv',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
}

const getNameFromUri = (uri: string): string => {
  const cleanUri = uri.split('?')[0] ?? ''
  const segments = cleanUri.split('/')
  const last = segments[segments.length - 1]
  if (last && last.length > 0) {
    return last
  }
  return `file-${Date.now()}`
}

const getMimeTypeFromName = (name: string): string | undefined => {
  const parts = name.split('.')
  const ext = parts[parts.length - 1]?.toLowerCase()
  if (!ext) {
    return undefined
  }
  return MIME_BY_EXT[ext]
}

const isMimeAllowed = (fileType: string | undefined, allowed: string[]) => {
  if (allowed.length === 0) {
    return true
  }
  if (!fileType) {
    return false
  }
  return allowed.some((allowedType) => {
    if (allowedType.endsWith('/*')) {
      const prefix = `${allowedType.slice(0, -1)}`
      return fileType.startsWith(prefix)
    }
    return fileType === allowedType
  })
}

const getBlobFromUri = async (uri: string, contentType: string): Promise<Blob> => {
  try {
    const response = await fetch(uri)
    if (!response.ok) {
      throw new Error(`Unable to read file: ${response.status}`)
    }
    return await response.blob()
  } catch (error) {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    })
    const dataUrl = `data:${contentType};base64,${base64}`
    const response = await fetch(dataUrl)
    return await response.blob()
  }
}

const useSupabaseUpload = (options: UseSupabaseUploadOptions) => {
  const {
    bucketName,
    path,
    allowedMimeTypes = [],
    maxFileSize = Number.POSITIVE_INFINITY,
    maxFiles = 1,
    cacheControl = 3600,
    upsert = false,
  } = options

  const [files, setFiles] = useState<FileWithPreview[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [errors, setErrors] = useState<{ name: string; message: string }[]>([])
  const [successes, setSuccesses] = useState<string[]>([])

  const isSuccess = useMemo(() => {
    if (errors.length === 0 && successes.length === 0) {
      return false
    }
    if (errors.length === 0 && successes.length === files.length) {
      return true
    }
    return false
  }, [errors.length, successes.length, files.length])

  const normalizeFile = useCallback(
    async (file: SupabaseUploadFile): Promise<FileWithPreview> => {
      const name = file.name ?? file.fileName ?? getNameFromUri(file.uri)
      const type = file.type ?? file.mimeType ?? getMimeTypeFromName(name)
      let size = file.size ?? file.fileSize

      if (size === undefined && Number.isFinite(maxFileSize)) {
        try {
          const info = await FileSystem.getInfoAsync(file.uri, { size: true })
          if (info.exists && typeof info.size === 'number') {
            size = info.size
          }
        } catch (error) {
          size = undefined
        }
      }

      return {
        uri: file.uri,
        name,
        type,
        size,
        preview: file.uri,
        errors: [],
      }
    },
    [maxFileSize]
  )

  const validateFile = useCallback(
    (file: FileWithPreview): UploadFileError[] => {
      const nextErrors: UploadFileError[] = []
      if (!isMimeAllowed(file.type, allowedMimeTypes)) {
        nextErrors.push({
          code: 'file-invalid-type',
          message: 'File type is not allowed.',
        })
      }
      if (Number.isFinite(maxFileSize) && typeof file.size === 'number' && file.size > maxFileSize) {
        nextErrors.push({
          code: 'file-too-large',
          message: `File size exceeds ${maxFileSize} bytes.`,
        })
      }
      return nextErrors
    },
    [allowedMimeTypes, maxFileSize]
  )

  const addFiles = useCallback(
    async (incoming: SupabaseUploadFile[]) => {
      const normalized = await Promise.all(incoming.map((file) => normalizeFile(file)))
      setFiles((current) => {
        const existingNames = new Set(current.map((file) => file.name))
        let remainingSlots = maxFiles - current.length
        const nextFiles = [...current]

        normalized.forEach((file) => {
          const errors: UploadFileError[] = []
          if (existingNames.has(file.name)) {
            errors.push({
              code: 'duplicate-file',
              message: 'Duplicate file name.',
            })
          }
          errors.push(...validateFile(file))
          if (remainingSlots <= 0) {
            errors.push({
              code: 'too-many-files',
              message: `Only ${maxFiles} file(s) allowed.`,
            })
          } else {
            remainingSlots -= 1
          }

          nextFiles.push({ ...file, errors })
          existingNames.add(file.name)
        })

        return nextFiles
      })
    },
    [maxFiles, normalizeFile, validateFile]
  )

  const removeFile = useCallback((name: string) => {
    setFiles((current) => current.filter((file) => file.name !== name))
    setErrors((current) => current.filter((error) => error.name !== name))
    setSuccesses((current) => current.filter((item) => item !== name))
  }, [])

  const clearFiles = useCallback(() => {
    setFiles([])
    setErrors([])
    setSuccesses([])
  }, [])

  useEffect(() => {
    if (files.length > maxFiles) {
      return
    }
    let changed = false
    const nextFiles = files.map((file) => {
      if (file.errors.some((error) => error.code === 'too-many-files')) {
        changed = true
        return {
          ...file,
          errors: file.errors.filter((error) => error.code !== 'too-many-files'),
        }
      }
      return file
    })
    if (changed) {
      setFiles(nextFiles)
    }
  }, [files, maxFiles])

  const onUpload = useCallback(async () => {
    setLoading(true)

    const filesWithErrors = errors.map((x) => x.name)
    const filesToUpload =
      filesWithErrors.length > 0
        ? [
            ...files.filter((f) => filesWithErrors.includes(f.name)),
            ...files.filter((f) => !successes.includes(f.name)),
          ]
        : files

    const readyFiles = filesToUpload.filter((file) => file.errors.length === 0)

    const responses = await Promise.all(
      readyFiles.map(async (file) => {
        const objectPath = path ? `${path}/${file.name}` : file.name
        const contentType =
          file.type ?? getMimeTypeFromName(file.name) ?? 'application/octet-stream'
        try {
          const blob = await getBlobFromUri(file.uri, contentType)
          const { error } = await supabase.storage.from(bucketName).upload(objectPath, blob, {
            cacheControl: cacheControl.toString(),
            upsert,
            contentType,
          })
          if (error) {
            return { name: file.name, message: error.message }
          }
          return { name: file.name, message: undefined }
        } catch (error) {
          return {
            name: file.name,
            message: error instanceof Error ? error.message : 'File upload failed.',
          }
        }
      })
    )

    const responseErrors = responses.filter((x) => x.message !== undefined)
    setErrors(responseErrors)

    const responseSuccesses = responses.filter((x) => x.message === undefined)
    const newSuccesses = Array.from(
      new Set([...successes, ...responseSuccesses.map((x) => x.name)])
    )
    setSuccesses(newSuccesses)

    setLoading(false)
  }, [files, path, bucketName, errors, successes, cacheControl, upsert])

  const setFileErrors = useCallback(
    (name: string, nextErrors: UploadFileError[]) => {
      setFiles((current) =>
        current.map((file) => (file.name === name ? { ...file, errors: nextErrors } : file))
      )
    },
    []
  )

  return {
    files,
    setFiles,
    addFiles,
    removeFile,
    clearFiles,
    setFileErrors,
    successes,
    isSuccess,
    loading,
    errors,
    setErrors,
    onUpload,
    maxFileSize: maxFileSize,
    maxFiles: maxFiles,
    allowedMimeTypes,
  }
}

export {
  useSupabaseUpload,
  type UseSupabaseUploadOptions,
  type UseSupabaseUploadReturn,
  type UploadFileError,
}
