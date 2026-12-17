import { describe, it, expect, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { middleware } from '@/middleware'

describe('middleware auth gate (cross-origin refresh architecture)', () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_API_BASE_URL
    delete process.env.AUTH_MIDDLEWARE_COOKIE_GATE
  })

  it('does not redirect when refresh cookie is absent in cross-origin mode', () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = 'https://api.example.com/api/v1'
    const request = new NextRequest('https://bayan.example.com/library')
    const response = middleware(request)
    expect(response.status).toBe(200)
    expect(response.headers.get('location')).toBeNull()
  })

  it('redirects when refresh cookie is absent in same-origin proxy mode', () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = '/api/v1'
    const request = new NextRequest('https://bayan.example.com/library')
    const response = middleware(request)
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toContain('/auth?redirect=%2Flibrary')
  })

  it('allows protected route when refresh cookie exists in same-origin proxy mode', () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = '/api/v1'
    const request = new NextRequest('https://bayan.example.com/library')
    request.cookies.set('bayan_refresh', 'opaque')
    const response = middleware(request)
    expect(response.status).toBe(200)
  })

  it('explicit override disables cookie gate even with same-origin API base', () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = '/api/v1'
    process.env.AUTH_MIDDLEWARE_COOKIE_GATE = 'false'
    const request = new NextRequest('https://bayan.example.com/library')
    const response = middleware(request)
    expect(response.status).toBe(200)
  })
})
