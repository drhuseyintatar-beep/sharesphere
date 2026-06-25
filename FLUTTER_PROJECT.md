# ShareSphere — Flutter Proje Yapısı

> © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.

## pubspec.yaml

```yaml
name: sharesphere
description: Akıllı, gerçek zamanlı paylaşımlı fotoğraf galerisi ve grup sohbet uygulaması.
version: 1.0.0+1

environment:
  sdk: ">=3.0.0 <4.0.0"

dependencies:
  flutter:
    sdk: flutter

  # Firebase Core
  firebase_core: ^2.24.0
  firebase_auth: ^4.15.0
  cloud_firestore: ^4.13.0
  firebase_storage: ^11.5.0
  firebase_messaging: ^14.7.0

  # UI & Navigation
  go_router: ^12.0.0
  flutter_animate: ^4.3.0

  # State Management
  provider: ^6.1.0
  # OR: flutter_bloc: ^8.1.3

  # Media
  image_picker: ^1.0.5
  image: ^4.1.3
  cached_network_image: ^3.3.0
  photo_view: ^0.14.0

  # QR Code
  qr_flutter: ^4.1.0
  mobile_scanner: ^3.5.0

  # AI
  google_generative_ai: ^0.2.0

  # Utilities
  uuid: ^4.2.1
  path_provider: ^2.1.1
  archive: ^3.4.9  # ZIP for Download All
  share_plus: ^7.2.1
  geolocator: ^10.1.0  # Geofencing

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.0
```

## Klasör Yapısı (Clean Architecture)

```
lib/
├── main.dart
├── firebase_options.dart          # FlutterFire CLI ile oluşturulur
│
├── core/
│   ├── constants/
│   │   └── app_constants.dart
│   ├── theme/
│   │   └── app_theme.dart         # Deep Space Gradient tema
│   └── utils/
│       ├── image_compressor.dart  # Client-side compression
│       └── zip_helper.dart        # Download All feature
│
├── models/
│   ├── user_model.dart
│   ├── event_model.dart
│   ├── photo_model.dart
│   └── message_model.dart
│
├── services/
│   ├── auth_service.dart          # Firebase Auth wrapper
│   ├── firestore_service.dart     # Real-time streams
│   ├── storage_service.dart       # Firebase Storage
│   ├── gemini_service.dart        # Gemini 1.5 Flash API
│   └── geofencing_service.dart    # Location-based triggers
│
├── providers/
│   ├── auth_provider.dart
│   ├── event_provider.dart
│   ├── gallery_provider.dart
│   └── chat_provider.dart
│
└── views/
    ├── auth/
    │   ├── login_screen.dart
    │   └── register_screen.dart
    ├── dashboard/
    │   ├── dashboard_screen.dart
    │   └── create_event_dialog.dart
    ├── gallery/
    │   ├── gallery_screen.dart
    │   ├── photo_viewer.dart
    │   └── upload_handler.dart
    ├── chat/
    │   ├── chat_screen.dart
    │   ├── message_bubble.dart
    │   └── ai_intent_overlay.dart
    ├── qr/
    │   └── qr_screen.dart
    ├── ai/
    │   └── ai_analysis_screen.dart
    └── settings/
        └── settings_screen.dart
```

## Firebase Güvenlik Kuralları

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Kullanıcılar kendi verilerini okuyabilir/yazabilir
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }

    // Etkinlikler: üyeler okuyabilir, oluşturan yazabilir
    match /events/{eventId} {
      allow read: if request.auth != null &&
        request.auth.uid in resource.data.members;
      allow create: if request.auth != null;
      allow update: if request.auth != null &&
        request.auth.uid == resource.data.created_by;

      // Fotoğraflar: üyeler okuyabilir/yazabilir
      match /photos/{photoId} {
        allow read, write: if request.auth != null &&
          request.auth.uid in get(/databases/$(database)/documents/events/$(eventId)).data.members;
      }

      // Mesajlar: üyeler okuyabilir/yazabilir
      match /messages/{messageId} {
        allow read, write: if request.auth != null &&
          request.auth.uid in get(/databases/$(database)/documents/events/$(eventId)).data.members;
      }
    }
  }
}
```

## Firebase Storage Kuralları

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /events/{eventId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
        && request.resource.size < 10 * 1024 * 1024  // 10MB limit
        && request.resource.contentType.matches('image/.*');
    }
  }
}
```

## Gemini AI Entegrasyonu

```dart
// lib/services/gemini_service.dart
import 'package:google_generative_ai/google_generative_ai.dart';

class GeminiService {
  late final GenerativeModel _model;

  GeminiService(String apiKey) {
    _model = GenerativeModel(
      model: 'gemini-1.5-flash',
      apiKey: apiKey,
    );
  }

  // Görsel analizi: NSFW + Türkçe etiketler + estetik skor
  Future<Map<String, dynamic>> analyzeImage(Uint8List imageBytes) async {
    final prompt = '''
Analyze this image and return ONLY a JSON object with:
{
  "nsfw_safe": boolean,
  "ai_tags": ["tag1", "tag2", ...] (in Turkish, max 6 tags),
  "aesthetic_score": float between 0.0 and 1.0,
  "highlight_worthy": boolean (true if score >= 0.75)
}
''';
    final content = [
      Content.multi([
        TextPart(prompt),
        DataPart('image/jpeg', imageBytes),
      ])
    ];
    final response = await _model.generateContent(content);
    return jsonDecode(response.text!);
  }

  // Sohbet intent tespiti
  Future<Map<String, dynamic>> detectChatIntent(List<String> messages) async {
    final prompt = '''
Analyze these chat messages and detect user intent.
Messages: ${messages.join('\n')}

Return ONLY a JSON object:
{
  "detected_intent": "expense_splitting" | "location_sharing" | "scheduling" | null,
  "suggested_quick_replies": ["reply1", "reply2", "reply3"],
  "action_button": "Split Bill" | "Share Location" | "Open Calendar" | null
}
''';
    final response = await _model.generateContent([Content.text(prompt)]);
    return jsonDecode(response.text!);
  }
}
```
