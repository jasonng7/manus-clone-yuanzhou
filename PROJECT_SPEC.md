# Pi-Travel Clone - Project Specification

## Overview

A comprehensive travel planning platform that transforms scattered travel information into organized, collaborative itineraries using AI-powered parsing, interactive maps, and real-time collaboration.

## Core Features

### 1. Intelligent Content Parsing
- **URL Parsing**: Extract destinations and activities from travel blog links, social media posts
- **Image OCR**: Parse flight confirmations, hotel bookings, travel guides from screenshots
- **Text Parsing**: Convert unstructured travel descriptions into structured itinerary data
- **LLM Integration**: Use AI to intelligently extract dates, destinations, activities, and logistics

### 2. Smart Route Planning
- **Drag-and-Drop Builder**: Reorder destinations and activities intuitively
- **Optimal Route Generation**: Automatically calculate best travel sequence
- **Map Visualization**: Interactive map showing all destinations and routes
- **Auto-Enhancement**: Fetch weather forecasts, transportation options, travel times

### 3. Collaborative Features
- **Real-time Editing**: Multiple users edit itineraries simultaneously
- **Shared Workspaces**: Invite friends to co-plan trips
- **Activity Comments**: Discuss and annotate specific trip elements
- **Version History**: Track changes and revert if needed

### 4. Recommendations Engine
- **Nearby Suggestions**: AI-powered local recommendations based on location and time
- **Hidden Gems**: Curated lesser-known attractions and dining
- **Time-based Suggestions**: Different recommendations for morning/afternoon/evening

### 5. Curated Content
- **Weekly Themes**: Seasonal and trending travel themes
- **Destination Collections**: Pre-built itineraries for popular destinations
- **User-generated Templates**: Community-shared trip templates

### 6. Interactive Maps
- **Route Visualization**: Show optimal travel paths between destinations
- **Pins and Markers**: Mark hotels, attractions, restaurants
- **Navigation Integration**: Directions between consecutive stops
- **Drawing Tools**: Mark custom areas or routes

### 7. Sharing & Export
- **Link Sharing**: Generate shareable links with customizable permissions
- **Image Export**: Convert itineraries to beautiful images for social media
- **PDF Export**: Download comprehensive trip plans
- **Social Integration**: Share directly to WeChat, Instagram, etc.

### 8. Flight & Hotel Extraction
- **Screenshot Parsing**: Extract flight numbers, times, gates from confirmation emails
- **Hotel Details**: Parse addresses, check-in times, booking references
- **Auto-population**: Automatically add extracted details to itinerary

## Technical Architecture

### Database Schema

**Core Tables:**
- `users`: User accounts and profiles
- `itineraries`: Trip plans (title, dates, destinations)
- `itinerary_days`: Daily breakdowns of trips
- `activities`: Individual stops/activities (restaurant, attraction, hotel)
- `collaborators`: User access and permissions for shared itineraries
- `recommendations`: Cached recommendations for locations
- `curated_collections`: Pre-built themes and templates
- `shared_links`: Public sharing links with access control

### API Structure (tRPC)

**Routers:**
- `itineraries`: CRUD operations, list, search
- `activities`: Add/edit/reorder activities within itineraries
- `parsing`: LLM-powered content extraction from URLs, text, images
- `maps`: Route optimization, geocoding, directions
- `recommendations`: Location-based suggestions
- `collaborators`: Sharing and permissions
- `sharing`: Generate and manage public links
- `collections`: Curated content and templates

### Frontend Components

**Key Pages:**
- Dashboard: Overview of user's trips
- Itinerary Editor: Main planning interface with map and activity list
- Collaboration View: Real-time co-editing workspace
- Recommendations Panel: Nearby suggestions and curated content
- Sharing Modal: Link generation and export options
- Collections Browser: Browse and import templates

**Core Components:**
- Map with route visualization
- Activity card with drag-and-drop
- Timeline view of daily activities
- Recommendation cards
- Sharing dialog

## Implementation Priorities

### Phase 1: Foundation (MVP)
- User authentication and dashboard
- Basic itinerary CRUD
- Manual activity addition
- Simple map visualization
- Basic sharing via links

### Phase 2: AI & Parsing
- LLM-powered URL parsing
- Text extraction and structuring
- Image OCR for flight/hotel details
- Intelligent date/time extraction

### Phase 3: Collaboration & Real-time
- Multi-user editing
- WebSocket for real-time updates
- Activity comments and annotations
- Permission management

### Phase 4: Intelligence
- Route optimization algorithm
- Recommendations engine
- Weather integration
- Transportation time calculation

### Phase 5: Polish & Content
- Curated collections
- Weekly themes
- Export to PDF/images
- Social sharing integration

## Design Principles

1. **Simplicity First**: Minimize friction in trip planning workflow
2. **Visual Clarity**: Use maps and timelines to make plans easy to understand
3. **Collaborative by Default**: Design for group planning from the start
4. **AI as Assistant**: LLM should feel like a helpful planning partner, not a black box
5. **Mobile-Friendly**: Support planning on-the-go

## Success Metrics

- Time to create first itinerary (target: < 5 minutes)
- Parsing accuracy for travel content (target: > 90%)
- User retention (target: > 40% weekly active)
- Collaboration adoption (target: > 30% of trips have multiple editors)
- Recommendation relevance (target: > 70% user satisfaction)

## External Integrations

- **Google Maps API**: Route optimization, geocoding, directions
- **LLM API**: Content parsing and recommendations
- **Weather API**: Forecast integration
- **Social Media**: Sharing integration
- **OCR Service**: Image text extraction
