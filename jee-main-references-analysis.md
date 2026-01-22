# JEE MAIN References Analysis

## Overview
This document provides a comprehensive analysis of all JEE MAIN references found in the codebase that need to be updated to NEET branding.

## Static Content References

### 1. Form Components
**File: `src/components/forms/registration-form.tsx`**
- Line 148-150: "Join TRIDENT JEE Main Challenge 2026" - Form heading text

### 2. Question Data Files
**File: `src/misc/questionList.ts`**
- Multiple test titles containing "JEE Main Very Simillar Test Test : X" (lines 4, 13, 22, 31, 40, 49, 58, 67, 76, 85)
- Test IDs using "jeemain-" prefix (lines 3, 12, 21, 30, 39, 48, 57, 66, 75, 84)
- Question source references: "jeeMains2021Questions", "jeeMains2021Questions2" (lines 7, 16)

**File: `src/misc/jeeMains2021Questions.ts`**
- File header comment: "JEE Main Examination Questions - September 01, 2021 (Evening Shift)" (line 1)
- Export names: `jeeMains2021Questions`, `jeeMains2021Answers` (lines 4, 1241)
- Variable name: `returnArr = [jeeMains2021Questions, jeeMains2021Answers]` (line 1301)

**File: `src/misc/jeeMains2021Questions2.ts`**
- File header comment: "JEE Main Examination Questions - August 31, 2021 (Morning Shift)" (line 1)
- Export names: `jeeMains2021Questions2`, `jeeMains2021Questions2Answers` (lines 4, 1435)
- Image paths containing "/jee-mains-2021/" and "/jee-mains-2021-aug31/" patterns (multiple occurrences)

## Redis Key Patterns

### 1. Session Management
**File: `src/app/portal/(test)/welcome/page.tsx`**
- Line 29: `await redis.get(\`jeemain:\${email}\`)`

**File: `src/app/portal/api/v1/submit/answers/route.ts`**
- Line 227: `const userData = await redis.get(\`jeemain:\${userId}\`)`
- Line 278: `await redis.set(\`jeemain:\${userId}\`, JSON.stringify(updatedUserData))`

**File: `src/app/portal/api/v1/me/route.ts`**
- Line 23: `const studentData = await redis.get(\`jeemain:\${id}\`)`
- Line 49: `type: parsedUser.type || 'jeemain'`

**File: `src/app/portal/api/v1/questions/route.ts`**
- Line 65: `const userData = await redis.get(\`jeemain:\${userId}\`)`

**File: `src/app/api/v1/me/route.ts`**
- Line 31: `const studentData = await redis.get(\`jeemain:\${id}\`)`

### 2. Registration Keys
**File: `src/app/api/submit-form/route.ts`**
- Line 103: `const existingRegistration = await redis.get(\`registration:jeemain:email:\${email}\`)`
- Line 136: `const redisKey = \`registration:jeemain:email:\${Date.now()}:\${Math.random()}\``
- Line 142: `await redis.set(\`registration:jeemain:email:\${email}\`, redisKey)`

**File: `src/app/api/v1/jeemain-signin/route.ts`**
- Line 100: `const registrationKey = await redis.get(\`registration:jeemain:email:\${sanitizedEmail}\`)`
- Line 108: `await redis.del(\`registration:jeemain:email:\${sanitizedEmail}\`)`
- Line 124: `const existingStudentData = await redis.get(\`jeemain:\${sanitizedEmail}\`)`
- Line 149: `type: 'jeemain'`
- Line 183: `type: 'jeemain'`
- Line 196: `await redis.set(\`jeemain:\${sanitizedEmail}\`, JSON.stringify(studentRecord))`
- Line 201: `type: 'jeemain'` (JWT payload)
- Line 233: `type: 'jeemain'` (logging)
- Line 257: `console.error('::jeemain-signin::', error)`

### 3. API Endpoints
**File: `src/components/Login.tsx`**
- Line 66: `const response = await fetch('/api/v1/jeemain-signin', {`

## Image Assets
**File: `src/app/portal/(auth)/page.tsx`**
- Line 15: `<Image alt={''} src={'/jeemain.png'} height={300} width={300} />`
- Line 27: `<Image alt={''} src={'/jeemain.png'} height={300} width={300} />`

## Public Image Directories
- `/public/jee-mains-2021/` - Directory containing physics, chemistry, mathematics question images
- `/public/jee-mains-2021-aug31/` - Directory containing physics, chemistry, mathematics question images
- `/public/jeemain.png` - Logo/image file

## Files Requiring Updates

### High Priority (Static Content)
1. `src/components/forms/registration-form.tsx` - Form heading text
2. `src/misc/questionList.ts` - Test titles and IDs
3. `src/misc/jeeMains2021Questions.ts` - File comments, export names, variable names
4. `src/misc/jeeMains2021Questions2.ts` - File comments, export names, image paths

### High Priority (Redis Keys)
1. `src/app/portal/(test)/welcome/page.tsx` - Session key pattern
2. `src/app/portal/api/v1/submit/answers/route.ts` - Session key patterns
3. `src/app/portal/api/v1/me/route.ts` - Session key pattern, type field
4. `src/app/portal/api/v1/questions/route.ts` - Session key pattern
5. `src/app/api/v1/me/route.ts` - Session key pattern
6. `src/app/api/submit-form/route.ts` - Registration key patterns
7. `src/app/api/v1/jeemain-signin/route.ts` - Multiple key patterns, type fields, logging
8. `src/components/Login.tsx` - API endpoint reference

### Medium Priority (Assets)
1. `src/app/portal/(auth)/page.tsx` - Image references
2. `/public/jeemain.png` - Image file (rename to neet.png)
3. `/public/jee-mains-2021/` - Directory (rename to neet-2021/)
4. `/public/jee-mains-2021-aug31/` - Directory (rename to neet-2021-aug31/)

### Low Priority (Configuration)
- No JEE MAIN references found in package.json or .env files

## Summary
- **Total files requiring updates**: 11 source files + 3 asset directories
- **Static content references**: 15+ instances across 4 files
- **Redis key patterns**: 20+ instances across 8 files
- **Image assets**: 2 instances + 2 directories + 1 image file
- **API endpoints**: 1 endpoint path requiring update

## Recommended Update Order
1. Update Redis key patterns first (backend functionality)
2. Update static content in components
3. Update question data files and exports
4. Update image assets and directory names
5. Final verification and testing