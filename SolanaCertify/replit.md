# Overview

SolanaCertify is a blockchain-based certificate authentication platform built with React, Express.js, and PostgreSQL. The application enables organizations to issue, verify, and manage digital certificates with blockchain integration for immutable record-keeping. It features role-based access control for administrators, certificate issuers, and verifiers, with a focus on providing a secure and user-friendly certificate management system.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side application is built with React and TypeScript using Vite as the build tool. The UI leverages shadcn/ui components with Radix UI primitives for accessible, customizable components styled with Tailwind CSS. The application uses React Router (wouter) for navigation and TanStack Query for server state management.

**Design System**: The application implements a comprehensive design system using shadcn/ui components, providing consistent styling through CSS custom properties and a neutral color palette. The component library includes form controls, navigation elements, data display components, and feedback mechanisms.

**State Management**: TanStack Query handles all server state with custom query functions that include authentication headers. Local authentication state is managed through a custom hook that persists user sessions in localStorage and handles token-based authentication.

**Routing & Navigation**: The application uses wouter for client-side routing with protected routes that require authentication. The layout includes a responsive sidebar navigation and header with role-based menu items.

## Backend Architecture
The server is built with Express.js and follows a RESTful API design pattern. The application uses JWT-based authentication with bcrypt for password hashing and session management.

**API Structure**: RESTful endpoints handle authentication, certificate management, verification processes, and administrative functions. The API includes comprehensive error handling middleware and request logging for debugging.

**Authentication & Authorization**: JWT tokens are used for stateless authentication with role-based access control. The system supports three user roles: admin, issuer, and verifier, each with specific permissions and access levels.

**Data Storage**: The application uses Drizzle ORM with PostgreSQL for data persistence. The database schema includes users, certificates, verifications, and issuer requests with proper foreign key relationships.

## Data Layer
**Database Design**: PostgreSQL database with tables for users, certificates, verifications, and issuer requests. The schema supports role-based access, certificate lifecycle management, and audit trails for verification attempts.

**ORM Configuration**: Drizzle ORM provides type-safe database operations with schema definitions in TypeScript. The configuration supports migrations and includes development-friendly schema management.

**Data Models**: Strongly typed interfaces using Zod schemas for validation, ensuring data integrity across the application layers.

## Development Environment
**Build System**: Vite provides fast development builds with hot module replacement. The production build process includes both client-side bundling and server-side compilation with esbuild.

**Development Tools**: TypeScript provides static type checking across the entire codebase. ESM modules are used throughout for modern JavaScript development practices.

# External Dependencies

## UI Framework & Styling
- **React 18**: Core frontend framework with modern hooks and concurrent features
- **Radix UI**: Primitive component library providing accessible UI building blocks
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent iconography

## Database & ORM
- **PostgreSQL**: Primary database system (configured for Neon serverless)
- **Drizzle ORM**: Type-safe database toolkit with schema management
- **@neondatabase/serverless**: Serverless PostgreSQL driver for cloud deployment

## Authentication & Security
- **jsonwebtoken**: JWT token generation and verification
- **bcrypt**: Password hashing and verification
- **Zod**: Runtime type validation and schema parsing

## Development & Build Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Static type checking and enhanced developer experience
- **esbuild**: Fast JavaScript bundler for production server builds

## State Management & Data Fetching
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form state management with validation
- **@hookform/resolvers**: Integration between React Hook Form and validation libraries

## Blockchain Integration
The application is designed for Solana blockchain integration, though the current implementation includes mock services for development. The architecture supports future integration with @solana/web3.js for wallet connections and on-chain certificate storage.