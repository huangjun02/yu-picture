// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** testBatchDelete POST /api/file/test/batch-delete */
export async function testBatchDeleteUsingPost(body: string[], options?: { [key: string]: any }) {
  return request<API.BaseResponseListString_>('/api/file/test/batch-delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** testCopy POST /api/file/test/copy */
export async function testCopyUsingPost(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.testCopyUsingPOSTParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseString_>('/api/file/test/copy', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** testDelete POST /api/file/test/delete */
export async function testDeleteUsingPost(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.testDeleteUsingPOSTParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseString_>('/api/file/test/delete', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** testDownloadStream GET /api/file/test/download-stream/ */
export async function testDownloadStreamUsingGet(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.testDownloadStreamUsingGETParams,
  options?: { [key: string]: any }
) {
  return request<any>('/api/file/test/download-stream/', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** testDownloadFile GET /api/file/test/download/ */
export async function testDownloadFileUsingGet(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.testDownloadFileUsingGETParams,
  options?: { [key: string]: any }
) {
  return request<any>('/api/file/test/download/', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** testObjectExists GET /api/file/test/exists */
export async function testObjectExistsUsingGet(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.testObjectExistsUsingGETParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean_>('/api/file/test/exists', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** testListObjects POST /api/file/test/list */
export async function testListObjectsUsingPost(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.testListObjectsUsingPOSTParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListCOSObjectSummary_>('/api/file/test/list', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** testMove POST /api/file/test/move */
export async function testMoveUsingPost(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.testMoveUsingPOSTParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseString_>('/api/file/test/move', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** completeMultipart POST /api/file/test/multipart/complete */
export async function completeMultipartUsingPost(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.completeMultipartUsingPOSTParams,
  body: API.MapStringString_[],
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseString_>('/api/file/test/multipart/complete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    params: {
      ...params,
    },
    data: body,
    ...(options || {}),
  })
}

/** initMultipart POST /api/file/test/multipart/init */
export async function initMultipartUsingPost(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.initMultipartUsingPOSTParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseString_>('/api/file/test/multipart/init', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** uploadPart POST /api/file/test/multipart/part */
export async function uploadPartUsingPost(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.uploadPartUsingPOSTParams,
  body: {},
  file?: File,
  options?: { [key: string]: any }
) {
  const formData = new FormData()

  if (file) {
    formData.append('file', file)
  }

  Object.keys(body).forEach((ele) => {
    const item = (body as any)[ele]

    if (item !== undefined && item !== null) {
      if (typeof item === 'object' && !(item instanceof File)) {
        if (item instanceof Array) {
          item.forEach((f) => formData.append(ele, f || ''))
        } else {
          formData.append(ele, new Blob([JSON.stringify(item)], { type: 'application/json' }))
        }
      } else {
        formData.append(ele, item)
      }
    }
  })

  return request<API.BaseResponseMapStringObject_>('/api/file/test/multipart/part', {
    method: 'POST',
    params: {
      ...params,
    },
    data: formData,
    requestType: 'form',
    ...(options || {}),
  })
}

/** testUploadFile POST /api/file/test/upload */
export async function testUploadFileUsingPost(
  body: {},
  file?: File,
  options?: { [key: string]: any }
) {
  const formData = new FormData()

  if (file) {
    formData.append('file', file)
  }

  Object.keys(body).forEach((ele) => {
    const item = (body as any)[ele]

    if (item !== undefined && item !== null) {
      if (typeof item === 'object' && !(item instanceof File)) {
        if (item instanceof Array) {
          item.forEach((f) => formData.append(ele, f || ''))
        } else {
          formData.append(ele, new Blob([JSON.stringify(item)], { type: 'application/json' }))
        }
      } else {
        formData.append(ele, item)
      }
    }
  })

  return request<API.BaseResponseString_>('/api/file/test/upload', {
    method: 'POST',
    data: formData,
    requestType: 'form',
    ...(options || {}),
  })
}

/** testUploadAppend POST /api/file/test/upload-append */
export async function testUploadAppendUsingPost(
  body: {},
  file?: File,
  options?: { [key: string]: any }
) {
  const formData = new FormData()

  if (file) {
    formData.append('file', file)
  }

  Object.keys(body).forEach((ele) => {
    const item = (body as any)[ele]

    if (item !== undefined && item !== null) {
      if (typeof item === 'object' && !(item instanceof File)) {
        if (item instanceof Array) {
          item.forEach((f) => formData.append(ele, f || ''))
        } else {
          formData.append(ele, new Blob([JSON.stringify(item)], { type: 'application/json' }))
        }
      } else {
        formData.append(ele, item)
      }
    }
  })

  return request<API.BaseResponseString_>('/api/file/test/upload-append', {
    method: 'POST',
    data: formData,
    requestType: 'form',
    ...(options || {}),
  })
}

/** testUploadStream POST /api/file/test/upload-stream */
export async function testUploadStreamUsingPost(
  body: {},
  file?: File,
  options?: { [key: string]: any }
) {
  const formData = new FormData()

  if (file) {
    formData.append('file', file)
  }

  Object.keys(body).forEach((ele) => {
    const item = (body as any)[ele]

    if (item !== undefined && item !== null) {
      if (typeof item === 'object' && !(item instanceof File)) {
        if (item instanceof Array) {
          item.forEach((f) => formData.append(ele, f || ''))
        } else {
          formData.append(ele, new Blob([JSON.stringify(item)], { type: 'application/json' }))
        }
      } else {
        formData.append(ele, item)
      }
    }
  })

  return request<API.BaseResponseString_>('/api/file/test/upload-stream', {
    method: 'POST',
    data: formData,
    requestType: 'form',
    ...(options || {}),
  })
}
