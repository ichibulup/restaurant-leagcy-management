'use client'

import { type ReactNode, useEffect, useMemo, useRef } from 'react'
import { Dropzone, DropzoneContent, DropzoneEmptyState } from '@/components/form/upload/dropzone'
import { useSupabaseUpload, type UseSupabaseUploadReturn } from '@/hooks/use-supabase-upload'
import { createClient } from '@/lib/supabase/client'

type FileUploadDemoProps = {
  bucketName?: string
  path?: string
  allowedMimeTypes?: string[]
  maxFiles?: number
  maxFileSize?: number
  onUploadComplete?: (publicUrls: string[], fileNames: string[]) => void
  autoUpload?: boolean
  render?: (props: UseSupabaseUploadReturn) => ReactNode
  className?: string
}

const supabase = createClient()

const resolvePath = (path: string | undefined, fileName: string) => {
  if (!path) {
    return fileName
  }
  const trimmed = path.replace(/\/+$/, '')
  return trimmed ? `${trimmed}/${fileName}` : fileName
}

const FileUploadDemo = ({
  bucketName = 'demo',
  path = 'test',
  allowedMimeTypes = ['image/*'],
  maxFiles = 2,
  maxFileSize = 1000 * 1000 * 10,
  onUploadComplete,
  autoUpload = false,
  render,
  className,
}: FileUploadDemoProps) => {
  const props = useSupabaseUpload({
    bucketName,
    path,
    allowedMimeTypes,
    maxFiles,
    maxFileSize,
  })
  const lastSuccessRef = useRef(false)

  const hasFileErrors = useMemo(
    () => props.files.some((file) => file.errors.length > 0),
    [props.files]
  )

  useEffect(() => {
    if (!autoUpload) {
      return
    }
    if (props.loading || props.files.length === 0) {
      return
    }
    if (hasFileErrors || props.errors.length > 0) {
      return
    }
    if (props.successes.length >= props.files.length) {
      return
    }
    props.onUpload()
  }, [
    autoUpload,
    hasFileErrors,
    props.errors.length,
    props.files.length,
    props.loading,
    props.onUpload,
    props.successes.length,
  ])

  useEffect(() => {
    if (!onUploadComplete) {
      return
    }
    if (!props.isSuccess || props.files.length === 0) {
      lastSuccessRef.current = props.isSuccess
      return
    }
    if (lastSuccessRef.current) {
      return
    }

    const fileNames = props.files.map((file) => file.name)
    const publicUrls = fileNames
      .map((fileName) => {
        const fullPath = resolvePath(path, fileName)
        return supabase.storage.from(bucketName).getPublicUrl(fullPath).data.publicUrl
      })
      .filter(Boolean)

    onUploadComplete(publicUrls, fileNames)
    lastSuccessRef.current = true
  }, [bucketName, path, onUploadComplete, props.files, props.isSuccess])

  if (render) {
    return (
      <div className={className || 'w-[500px]'}>
        <input className="sr-only" {...props.getInputProps()} />
        {render(props)}
      </div>
    )
  }

  return (
    <div className={className || 'w-[500px]'}>
      <Dropzone {...props}>
        <DropzoneEmptyState />
        <DropzoneContent />
      </Dropzone>
    </div>
  )
}

export { FileUploadDemo }
