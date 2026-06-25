# ShareSphere — Firebase Entegrasyon Rehberi

> © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.
> Hazırlayan: ShareSphere Teknik Ekibi | Versiyon: 1.0 | Tarih: Haziran 2025

---

## İçindekiler

1. [Ön Gereksinimler](#1-ön-gereksinimler)
2. [Firebase Projesi Oluşturma](#2-firebase-projesi-oluşturma)
3. [Flutter Projesine Firebase Ekleme](#3-flutter-projesine-firebase-ekleme)
4. [Firebase Authentication](#4-firebase-authentication)
5. [Cloud Firestore](#5-cloud-firestore)
6. [Firebase Storage](#6-firebase-storage)
7. [Firebase Cloud Messaging (FCM)](#7-firebase-cloud-messaging-fcm)
8. [Gemini AI Entegrasyonu](#8-gemini-ai-entegrasyonu)
9. [Güvenlik Kuralları](#9-güvenlik-kuralları)
10. [Test ve Doğrulama](#10-test-ve-doğrulama)
11. [Sık Karşılaşılan Hatalar](#11-sık-karşılaşılan-hatalar)

---

## 1. Ön Gereksinimler

Entegrasyona başlamadan önce aşağıdaki araçların sisteminizde kurulu olduğunu doğrulayın:

| Araç | Minimum Versiyon | Kontrol Komutu |
|---|---|---|
| Flutter SDK | 3.10.0+ | `flutter --version` |
| Dart SDK | 3.0.0+ | `dart --version` |
| Node.js | 18.0.0+ | `node --version` |
| Firebase CLI | 13.0.0+ | `firebase --version` |
| FlutterFire CLI | 1.0.0+ | `flutterfire --version` |
| Android Studio / Xcode | Güncel | — |

### Firebase CLI Kurulumu

```bash
# Firebase CLI'yi global olarak kur
npm install -g firebase-tools

# Firebase hesabınıza giriş yapın
firebase login

# FlutterFire CLI'yi kur
dart pub global activate flutterfire_cli

# PATH'e ekle (macOS/Linux)
export PATH="$PATH":"$HOME/.pub-cache/bin"
```

---

## 2. Firebase Projesi Oluşturma

### Adım 2.1 — Firebase Console'a Giriş

1. [console.firebase.google.com](https://console.firebase.google.com) adresine gidin
2. Google hesabınızla oturum açın
3. **"Proje Ekle"** butonuna tıklayın

### Adım 2.2 — Proje Yapılandırması

```
Proje adı: sharesphere-prod
           (veya: sharesphere-dev — geliştirme ortamı için)

Google Analytics: ✅ Etkinleştir (önerilir)
Analytics hesabı: Default Account for Firebase
```

> **Önemli:** Proje adı küçük harf, tire ve rakamlardan oluşmalıdır. Sonradan değiştirilemez.

### Adım 2.3 — Spark (Ücretsiz) vs Blaze (Kullandıkça Öde) Plan

| Özellik | Spark (Ücretsiz) | Blaze (Kullandıkça Öde) |
|---|---|---|
| Firestore okuma | 50.000/gün | Sınırsız |
| Firestore yazma | 20.000/gün | Sınırsız |
| Storage | 5 GB | Sınırsız |
| Cloud Functions | ❌ | ✅ |
| Gemini AI (Functions) | ❌ | ✅ |
| FCM Push | ✅ | ✅ |

> **Tavsiye:** Geliştirme için Spark, production için Blaze planını kullanın. Blaze'de bütçe limiti tanımlayabilirsiniz.

---

## 3. Flutter Projesine Firebase Ekleme

### Adım 3.1 — pubspec.yaml Bağımlılıkları

`pubspec.yaml` dosyanıza aşağıdaki bağımlılıkları ekleyin:

```yaml
dependencies:
  flutter:
    sdk: flutter

  # Firebase Core — HER ZAMAN İLK EKLENECEK
  firebase_core: ^2.24.0

  # Authentication
  firebase_auth: ^4.15.0

  # Veritabanı
  cloud_firestore: ^4.13.0

  # Dosya depolama
  firebase_storage: ^11.5.0

  # Push bildirimleri
  firebase_messaging: ^14.7.0

  # Performans izleme (opsiyonel)
  firebase_performance: ^0.9.3+8

  # Crashlytics (opsiyonel ama önerilir)
  firebase_crashlytics: ^3.4.8
```

```bash
# Bağımlılıkları yükle
flutter pub get
```

### Adım 3.2 — FlutterFire CLI ile Otomatik Yapılandırma

```bash
# Proje kök dizininde çalıştırın
cd /path/to/sharesphere

# FlutterFire yapılandırmasını başlat
flutterfire configure
```

Bu komut sizi adım adım yönlendirir:

```
? Please select a Firebase project to configure your Flutter application with:
  ❯ sharesphere-prod (sharesphere-prod)
    Create a new project

? Which platforms should your configuration support?
  ✅ android
  ✅ ios
  ✅ web (opsiyonel)

✔ Firebase configuration file lib/firebase_options.dart generated successfully
```

### Adım 3.3 — main.dart Yapılandırması

`lib/main.dart` dosyasını aşağıdaki gibi güncelleyin:

```dart
import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_crashlytics/firebase_crashlytics.dart';
import 'firebase_options.dart'; // FlutterFire CLI tarafından oluşturulur

void main() async {
  // Flutter binding'i başlat
  WidgetsFlutterBinding.ensureInitialized();

  // Firebase'i başlat
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );

  // Crashlytics — yakalanmamış hataları Firebase'e gönder
  FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;

  runApp(const ShareSphereApp());
}
```

### Adım 3.4 — Android Yapılandırması

`android/app/build.gradle` dosyasında minimum SDK versiyonunu kontrol edin:

```gradle
android {
    defaultConfig {
        minSdkVersion 21  // Firebase için minimum 21 gereklidir
        targetSdkVersion 34
        multiDexEnabled true  // Büyük projeler için
    }
}
```

`android/build.gradle` dosyasında Google Services plugin'ini ekleyin:

```gradle
buildscript {
    dependencies {
        classpath 'com.google.gms:google-services:4.4.0'
    }
}
```

`android/app/build.gradle` dosyasının en altına ekleyin:

```gradle
apply plugin: 'com.google.gms.google-services'
```

### Adım 3.5 — iOS Yapılandırması

```bash
# iOS bağımlılıklarını yükle
cd ios && pod install && cd ..
```

`ios/Runner/Info.plist` dosyasına ekleyin (FCM için):

```xml
<key>FirebaseAppDelegateProxyEnabled</key>
<false/>
```

---

## 4. Firebase Authentication

### Adım 4.1 — Console'da Auth Aktifleştirme

1. Firebase Console → **Authentication** → **Sign-in method**
2. Aşağıdaki sağlayıcıları etkinleştirin:

| Sağlayıcı | Kullanım | Durum |
|---|---|---|
| Email/Şifre | Ana giriş yöntemi | ✅ Etkinleştir |
| Anonim | Misafir kullanıcı | ✅ Etkinleştir |
| Google | Sosyal giriş | ✅ Etkinleştir (opsiyonel) |

### Adım 4.2 — Auth Service Implementasyonu

`lib/services/auth_service.dart` dosyasını oluşturun:

```dart
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

class AuthService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _db = FirebaseFirestore.instance;

  // Mevcut kullanıcı stream'i
  Stream<User?> get authStateChanges => _auth.authStateChanges();

  // Email/Şifre ile giriş
  Future<UserCredential> signInWithEmail({
    required String email,
    required String password,
  }) async {
    try {
      return await _auth.signInWithEmailAndPassword(
        email: email,
        password: password,
      );
    } on FirebaseAuthException catch (e) {
      throw _handleAuthException(e);
    }
  }

  // Email/Şifre ile kayıt
  Future<UserCredential> registerWithEmail({
    required String email,
    required String password,
    required String name,
  }) async {
    try {
      final credential = await _auth.createUserWithEmailAndPassword(
        email: email,
        password: password,
      );

      // Kullanıcı profilini güncelle
      await credential.user?.updateDisplayName(name);

      // Firestore'a kullanıcı kaydı oluştur
      await _db.collection('users').doc(credential.user!.uid).set({
        'name': name,
        'email': email,
        'created_at': FieldValue.serverTimestamp(),
        'avatar_url': null,
      });

      return credential;
    } on FirebaseAuthException catch (e) {
      throw _handleAuthException(e);
    }
  }

  // Anonim giriş
  Future<UserCredential> signInAnonymously() async {
    return await _auth.signInAnonymously();
  }

  // Çıkış
  Future<void> signOut() async {
    await _auth.signOut();
  }

  // Hata mesajlarını Türkçeleştir
  String _handleAuthException(FirebaseAuthException e) {
    switch (e.code) {
      case 'user-not-found':
        return 'Bu e-posta adresiyle kayıtlı kullanıcı bulunamadı.';
      case 'wrong-password':
        return 'Hatalı şifre. Lütfen tekrar deneyin.';
      case 'email-already-in-use':
        return 'Bu e-posta adresi zaten kullanımda.';
      case 'weak-password':
        return 'Şifre en az 6 karakter olmalıdır.';
      case 'invalid-email':
        return 'Geçersiz e-posta adresi.';
      case 'too-many-requests':
        return 'Çok fazla başarısız deneme. Lütfen bekleyin.';
      default:
        return 'Bir hata oluştu: ${e.message}';
    }
  }
}
```

---

## 5. Cloud Firestore

### Adım 5.1 — Console'da Firestore Aktifleştirme

1. Firebase Console → **Firestore Database** → **Veritabanı oluştur**
2. Mod seçimi:
   - **Production mode** → Güvenlik kurallarıyla başlar (önerilir)
   - Test mode → 30 gün açık erişim (sadece geliştirme için)
3. Konum seçimi: `europe-west1` (Frankfurt — Türkiye'ye en yakın)

### Adım 5.2 — Veri Modelleri

```dart
// lib/models/event_model.dart
import 'package:cloud_firestore/cloud_firestore.dart';

class EventModel {
  final String eventId;
  final String eventName;
  final String createdBy;
  final List<String> members;
  final String? location;
  final GeoPoint? geoPoint;
  final DateTime createdAt;
  final String? coverImageUrl;

  EventModel({
    required this.eventId,
    required this.eventName,
    required this.createdBy,
    required this.members,
    this.location,
    this.geoPoint,
    required this.createdAt,
    this.coverImageUrl,
  });

  // Firestore'dan dönüştür
  factory EventModel.fromFirestore(DocumentSnapshot doc) {
    final data = doc.data() as Map<String, dynamic>;
    return EventModel(
      eventId: doc.id,
      eventName: data['event_name'] ?? '',
      createdBy: data['created_by'] ?? '',
      members: List<String>.from(data['members'] ?? []),
      location: data['location'],
      geoPoint: data['geo_point'],
      createdAt: (data['created_at'] as Timestamp).toDate(),
      coverImageUrl: data['cover_image_url'],
    );
  }

  // Firestore'a dönüştür
  Map<String, dynamic> toFirestore() {
    return {
      'event_name': eventName,
      'created_by': createdBy,
      'members': members,
      'location': location,
      'geo_point': geoPoint,
      'created_at': FieldValue.serverTimestamp(),
      'cover_image_url': coverImageUrl,
    };
  }
}
```

```dart
// lib/models/photo_model.dart
class PhotoModel {
  final String photoId;
  final String storageUrl;
  final String thumbnailUrl;
  final String uploadedBy;
  final DateTime uploadedAt;
  final List<String> aiTags;
  final double aestheticScore;
  final bool nsfwSafe;
  final bool highlightWorthy;

  PhotoModel({
    required this.photoId,
    required this.storageUrl,
    required this.thumbnailUrl,
    required this.uploadedBy,
    required this.uploadedAt,
    required this.aiTags,
    required this.aestheticScore,
    required this.nsfwSafe,
    required this.highlightWorthy,
  });

  factory PhotoModel.fromFirestore(DocumentSnapshot doc) {
    final data = doc.data() as Map<String, dynamic>;
    return PhotoModel(
      photoId: doc.id,
      storageUrl: data['storage_url'] ?? '',
      thumbnailUrl: data['thumbnail_url'] ?? '',
      uploadedBy: data['uploaded_by'] ?? '',
      uploadedAt: (data['uploaded_at'] as Timestamp).toDate(),
      aiTags: List<String>.from(data['ai_tags'] ?? []),
      aestheticScore: (data['aesthetic_score'] ?? 0.0).toDouble(),
      nsfwSafe: data['nsfw_safe'] ?? true,
      highlightWorthy: data['highlight_worthy'] ?? false,
    );
  }
}
```

### Adım 5.3 — Firestore Service

```dart
// lib/services/firestore_service.dart
import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/event_model.dart';
import '../models/photo_model.dart';
import '../models/message_model.dart';

class FirestoreService {
  final FirebaseFirestore _db = FirebaseFirestore.instance;

  // ─── ETKİNLİKLER ───────────────────────────────────────────

  // Etkinlik oluştur
  Future<String> createEvent(EventModel event) async {
    final docRef = await _db.collection('events').add(event.toFirestore());
    return docRef.id;
  }

  // Kullanıcının etkinliklerini gerçek zamanlı dinle
  Stream<List<EventModel>> getUserEventsStream(String uid) {
    return _db
        .collection('events')
        .where('members', arrayContains: uid)
        .orderBy('created_at', descending: true)
        .snapshots()
        .map((snap) => snap.docs.map(EventModel.fromFirestore).toList());
  }

  // Etkinliğe üye ekle (QR ile katılım)
  Future<void> joinEvent(String eventId, String uid) async {
    await _db.collection('events').doc(eventId).update({
      'members': FieldValue.arrayUnion([uid]),
    });
  }

  // ─── FOTOĞRAFLAR ───────────────────────────────────────────

  // Fotoğraf meta verisini kaydet
  Future<void> savePhotoMetadata({
    required String eventId,
    required PhotoModel photo,
  }) async {
    await _db
        .collection('events')
        .doc(eventId)
        .collection('photos')
        .doc(photo.photoId)
        .set({
      'storage_url': photo.storageUrl,
      'thumbnail_url': photo.thumbnailUrl,
      'uploaded_by': photo.uploadedBy,
      'uploaded_at': FieldValue.serverTimestamp(),
      'ai_tags': photo.aiTags,
      'aesthetic_score': photo.aestheticScore,
      'nsfw_safe': photo.nsfwSafe,
      'highlight_worthy': photo.highlightWorthy,
    });
  }

  // Etkinlik fotoğraflarını gerçek zamanlı dinle
  Stream<List<PhotoModel>> getPhotosStream(String eventId) {
    return _db
        .collection('events')
        .doc(eventId)
        .collection('photos')
        .where('nsfw_safe', isEqualTo: true) // NSFW filtresi
        .orderBy('uploaded_at', descending: true)
        .snapshots()
        .map((snap) => snap.docs.map(PhotoModel.fromFirestore).toList());
  }

  // ─── MESAJLAR ──────────────────────────────────────────────

  // Mesaj gönder
  Future<void> sendMessage({
    required String eventId,
    required String senderId,
    required String senderName,
    required String content,
    String messageType = 'text',
  }) async {
    await _db
        .collection('events')
        .doc(eventId)
        .collection('messages')
        .add({
      'sender_id': senderId,
      'sender_name': senderName,
      'message_type': messageType,
      'content': content,
      'timestamp': FieldValue.serverTimestamp(),
    });
  }

  // Mesajları gerçek zamanlı dinle
  Stream<QuerySnapshot> getMessagesStream(String eventId) {
    return _db
        .collection('events')
        .doc(eventId)
        .collection('messages')
        .orderBy('timestamp')
        .snapshots();
  }
}
```

### Adım 5.4 — Offline Persistence

```dart
// main.dart içinde Firebase.initializeApp'tan sonra ekleyin
FirebaseFirestore.instance.settings = const Settings(
  persistenceEnabled: true,      // Offline çalışma
  cacheSizeBytes: Settings.CACHE_SIZE_UNLIMITED,
);
```

---

## 6. Firebase Storage

### Adım 6.1 — Console'da Storage Aktifleştirme

1. Firebase Console → **Storage** → **Başlayın**
2. Konum: `europe-west1` (Firestore ile aynı bölge)
3. Güvenlik kuralları: Production mode seçin

### Adım 6.2 — Storage Service

```dart
// lib/services/storage_service.dart
import 'dart:io';
import 'dart:typed_data';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:image/image.dart' as img;
import 'package:uuid/uuid.dart';

class StorageService {
  final FirebaseStorage _storage = FirebaseStorage.instance;
  final _uuid = const Uuid();

  // Fotoğraf yükle (orijinal + thumbnail)
  Future<Map<String, String>> uploadPhoto({
    required String eventId,
    required File imageFile,
    required String uploadedBy,
    void Function(double progress)? onProgress,
  }) async {
    final photoId = _uuid.v4();

    // 1. Thumbnail oluştur (client-side compression)
    final thumbnail = await _createThumbnail(imageFile);

    // 2. Orijinal fotoğrafı yükle
    final originalRef = _storage.ref('events/$eventId/photos/$photoId.jpg');
    final uploadTask = originalRef.putFile(
      imageFile,
      SettableMetadata(
        contentType: 'image/jpeg',
        customMetadata: {
          'uploaded_by': uploadedBy,
          'event_id': eventId,
        },
      ),
    );

    // İlerleme takibi
    uploadTask.snapshotEvents.listen((snapshot) {
      final progress = snapshot.bytesTransferred / snapshot.totalBytes;
      onProgress?.call(progress);
    });

    await uploadTask;
    final storageUrl = await originalRef.getDownloadURL();

    // 3. Thumbnail'i yükle
    final thumbRef = _storage.ref('events/$eventId/thumbnails/$photoId.jpg');
    await thumbRef.putData(
      thumbnail,
      SettableMetadata(contentType: 'image/jpeg'),
    );
    final thumbnailUrl = await thumbRef.getDownloadURL();

    return {
      'photo_id': photoId,
      'storage_url': storageUrl,
      'thumbnail_url': thumbnailUrl,
    };
  }

  // Thumbnail oluştur (800x800 max, %80 kalite)
  Future<Uint8List> _createThumbnail(File imageFile) async {
    final bytes = await imageFile.readAsBytes();
    final image = img.decodeImage(bytes)!;

    final thumbnail = img.copyResize(
      image,
      width: image.width > image.height ? 800 : null,
      height: image.height >= image.width ? 800 : null,
    );

    return Uint8List.fromList(img.encodeJpg(thumbnail, quality: 80));
  }

  // Fotoğraf sil
  Future<void> deletePhoto(String eventId, String photoId) async {
    await Future.wait([
      _storage.ref('events/$eventId/photos/$photoId.jpg').delete(),
      _storage.ref('events/$eventId/thumbnails/$photoId.jpg').delete(),
    ]);
  }

  // Tüm etkinlik fotoğraflarını ZIP olarak indir
  Future<String> downloadAllPhotos(String eventId) async {
    // Bu işlem Cloud Functions üzerinden yapılır
    // Bkz. Adım 7 — Cloud Functions
    throw UnimplementedError('Cloud Functions gerektirir');
  }
}
```

---

## 7. Firebase Cloud Messaging (FCM)

### Adım 7.1 — Console Yapılandırması

1. Firebase Console → **Proje Ayarları** → **Cloud Messaging**
2. Android için **Server Key**'i not alın
3. iOS için APNs sertifikasını yükleyin:
   - Apple Developer Console → Certificates → APNs Auth Key
   - `.p8` dosyasını Firebase Console'a yükleyin

### Adım 7.2 — FCM Service

```dart
// lib/services/notification_service.dart
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';

// Arka plan mesaj işleyici — top-level function olmalı
@pragma('vm:entry-point')
Future<void> _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  print('Arka plan bildirimi: ${message.notification?.title}');
}

class NotificationService {
  final FirebaseMessaging _messaging = FirebaseMessaging.instance;
  final FlutterLocalNotificationsPlugin _localNotifications =
      FlutterLocalNotificationsPlugin();

  Future<void> initialize() async {
    // Arka plan handler'ı kaydet
    FirebaseMessaging.onBackgroundMessage(_firebaseMessagingBackgroundHandler);

    // İzin iste (iOS)
    final settings = await _messaging.requestPermission(
      alert: true,
      badge: true,
      sound: true,
    );

    if (settings.authorizationStatus == AuthorizationStatus.authorized) {
      // FCM token'ı al ve Firestore'a kaydet
      final token = await _messaging.getToken();
      print('FCM Token: $token');
      // Firestore: users/{uid}/fcm_token = token
    }

    // Ön plan bildirimleri
    FirebaseMessaging.onMessage.listen((message) {
      _showLocalNotification(message);
    });
  }

  // Yerel bildirim göster
  Future<void> _showLocalNotification(RemoteMessage message) async {
    const androidDetails = AndroidNotificationDetails(
      'sharesphere_channel',
      'ShareSphere Bildirimleri',
      importance: Importance.high,
      priority: Priority.high,
    );

    await _localNotifications.show(
      message.hashCode,
      message.notification?.title ?? 'ShareSphere',
      message.notification?.body,
      const NotificationDetails(android: androidDetails),
    );
  }

  // Etkinlik konusuna abone ol
  Future<void> subscribeToEvent(String eventId) async {
    await _messaging.subscribeToTopic('event_$eventId');
  }

  // Abonelikten çık
  Future<void> unsubscribeFromEvent(String eventId) async {
    await _messaging.unsubscribeFromTopic('event_$eventId');
  }
}
```

---

## 8. Gemini AI Entegrasyonu

### Adım 8.1 — API Anahtarı Alma

1. [aistudio.google.com](https://aistudio.google.com) adresine gidin
2. **"Get API Key"** → **"Create API key in new project"**
3. API anahtarını güvenli bir yerde saklayın

> **Güvenlik Uyarısı:** API anahtarını kaynak koduna yazmayın. Flutter'da `--dart-define` veya Firebase Remote Config kullanın.

```bash
# Güvenli çalıştırma
flutter run --dart-define=GEMINI_API_KEY=your_api_key_here
```

### Adım 8.2 — Gemini Service

```dart
// lib/services/gemini_service.dart
import 'dart:typed_data';
import 'dart:convert';
import 'package:google_generative_ai/google_generative_ai.dart';

class GeminiService {
  late final GenerativeModel _visionModel;
  late final GenerativeModel _textModel;

  GeminiService() {
    const apiKey = String.fromEnvironment('GEMINI_API_KEY');

    _visionModel = GenerativeModel(
      model: 'gemini-1.5-flash',
      apiKey: apiKey,
      generationConfig: GenerationConfig(
        responseMimeType: 'application/json',
        temperature: 0.1, // Tutarlı sonuçlar için düşük temperature
      ),
    );

    _textModel = GenerativeModel(
      model: 'gemini-1.5-flash',
      apiKey: apiKey,
      generationConfig: GenerationConfig(
        responseMimeType: 'application/json',
        temperature: 0.3,
      ),
    );
  }

  // ─── GÖRSEL ANALİZİ ────────────────────────────────────────

  Future<Map<String, dynamic>> analyzeImage(Uint8List imageBytes) async {
    const prompt = '''
Analyze this image and return ONLY a valid JSON object with these exact fields:
{
  "nsfw_safe": boolean (true if image is safe for all audiences),
  "ai_tags": array of 4-6 descriptive tags in Turkish (e.g. ["festival", "eğlence", "arkadaşlar"]),
  "aesthetic_score": float between 0.0 and 1.0 (composition, lighting, overall quality),
  "highlight_worthy": boolean (true if aesthetic_score >= 0.75),
  "mood": string describing the mood in Turkish (e.g. "Neşeli ve enerjik"),
  "composition": string describing composition quality in Turkish
}
Return ONLY the JSON object, no markdown, no explanation.
''';

    final content = [
      Content.multi([
        TextPart(prompt),
        DataPart('image/jpeg', imageBytes),
      ])
    ];

    try {
      final response = await _visionModel.generateContent(content);
      final jsonText = response.text ?? '{}';
      return jsonDecode(jsonText) as Map<String, dynamic>;
    } catch (e) {
      // Hata durumunda güvenli varsayılan değerler
      return {
        'nsfw_safe': true,
        'ai_tags': ['fotoğraf'],
        'aesthetic_score': 0.5,
        'highlight_worthy': false,
        'mood': 'Belirsiz',
        'composition': 'Analiz edilemedi',
      };
    }
  }

  // ─── SOHBET INTENT TESPİTİ ─────────────────────────────────

  Future<Map<String, dynamic>> detectChatIntent(
    List<String> recentMessages,
  ) async {
    final messagesText = recentMessages
        .take(10) // Son 10 mesaj
        .join('\n');

    final prompt = '''
Analyze these Turkish chat messages and detect the primary user intent.
Messages:
$messagesText

Return ONLY a valid JSON object:
{
  "detected_intent": one of ["expense_splitting", "location_sharing", "scheduling", null],
  "confidence": float between 0.0 and 1.0,
  "suggested_quick_replies": array of 2-3 short Turkish reply suggestions,
  "action_button": one of ["Split Bill", "Share Location", "Open Calendar", null]
}

Intent definitions:
- expense_splitting: messages about money, bills, payments, splitting costs
- location_sharing: messages about location, getting lost, meeting point
- scheduling: messages about dates, times, planning future meetings
- null: no specific intent detected

Return ONLY the JSON object.
''';

    try {
      final response = await _textModel.generateContent([
        Content.text(prompt),
      ]);
      final jsonText = response.text ?? '{}';
      return jsonDecode(jsonText) as Map<String, dynamic>;
    } catch (e) {
      return {
        'detected_intent': null,
        'confidence': 0.0,
        'suggested_quick_replies': ['👍 Harika!', '😄 Katılıyorum'],
        'action_button': null,
      };
    }
  }
}
```

---

## 9. Güvenlik Kuralları

### Adım 9.1 — Firestore Güvenlik Kuralları

Firebase Console → Firestore → **Kurallar** sekmesine yapıştırın:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Yardımcı fonksiyon: Etkinlik üyesi mi?
    function isEventMember(eventId) {
      return request.auth != null &&
        request.auth.uid in get(
          /databases/$(database)/documents/events/$(eventId)
        ).data.members;
    }

    // ─── KULLANICILAR ─────────────────────────────────────
    match /users/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == uid;
    }

    // ─── ETKİNLİKLER ──────────────────────────────────────
    match /events/{eventId} {
      // Üyeler okuyabilir
      allow read: if request.auth != null &&
        request.auth.uid in resource.data.members;

      // Giriş yapmış herkes oluşturabilir
      allow create: if request.auth != null &&
        request.auth.uid in request.resource.data.members;

      // Sadece oluşturan güncelleyebilir
      allow update: if request.auth != null &&
        request.auth.uid == resource.data.created_by;

      // Sadece oluşturan silebilir
      allow delete: if request.auth != null &&
        request.auth.uid == resource.data.created_by;

      // ─── FOTOĞRAFLAR ──────────────────────────────────
      match /photos/{photoId} {
        allow read: if isEventMember(eventId);
        allow create: if isEventMember(eventId) &&
          request.resource.data.nsfw_safe == true; // NSFW filtresi
        allow delete: if request.auth != null &&
          (request.auth.uid == resource.data.uploaded_by ||
           request.auth.uid == get(
             /databases/$(database)/documents/events/$(eventId)
           ).data.created_by);
      }

      // ─── MESAJLAR ─────────────────────────────────────
      match /messages/{messageId} {
        allow read: if isEventMember(eventId);
        allow create: if isEventMember(eventId) &&
          request.resource.data.sender_id == request.auth.uid;
        // Mesajlar silinemez (audit trail)
        allow delete: if false;
      }
    }
  }
}
```

### Adım 9.2 — Storage Güvenlik Kuralları

Firebase Console → Storage → **Kurallar** sekmesine yapıştırın:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /events/{eventId}/{allPaths=**} {
      // Okuma: giriş yapmış herkes
      allow read: if request.auth != null;

      // Yazma: giriş yapmış, dosya boyutu < 10MB, sadece resim
      allow write: if request.auth != null
        && request.resource.size < 10 * 1024 * 1024
        && request.resource.contentType.matches('image/.*');

      // Silme: sadece yükleyen kullanıcı
      allow delete: if request.auth != null
        && request.resource.metadata['uploaded_by'] == request.auth.uid;
    }
  }
}
```

---

## 10. Test ve Doğrulama

### Adım 10.1 — Firebase Emulator Suite (Yerel Test)

```bash
# Emulator'ları kur
firebase init emulators

# Seçin:
# ✅ Authentication Emulator (port: 9099)
# ✅ Firestore Emulator (port: 8080)
# ✅ Storage Emulator (port: 9199)

# Emulator'ları başlat
firebase emulators:start
```

Flutter uygulamasında emulator'a bağlanın:

```dart
// main.dart — sadece debug modda
if (kDebugMode) {
  await FirebaseAuth.instance.useAuthEmulator('localhost', 9099);
  FirebaseFirestore.instance.useFirestoreEmulator('localhost', 8080);
  await FirebaseStorage.instance.useStorageEmulator('localhost', 9199);
}
```

### Adım 10.2 — Test Senaryoları

| Test | Beklenen Sonuç | Durum |
|---|---|---|
| Email ile kayıt | Kullanıcı oluşturulur, Firestore'a kaydedilir | ⬜ |
| Email ile giriş | Token alınır, dashboard açılır | ⬜ |
| Etkinlik oluşturma | Firestore'da belge oluşur | ⬜ |
| QR ile katılım | Üye listesine eklenir | ⬜ |
| Fotoğraf yükleme | Storage'a yüklenir, Firestore meta verisi kaydedilir | ⬜ |
| Gerçek zamanlı galeri | Yeni fotoğraf anında görünür | ⬜ |
| Mesaj gönderme | Tüm üyelere anında iletilir | ⬜ |
| AI analizi | Türkçe etiketler ve skor döner | ⬜ |
| Push bildirimi | Yeni fotoğrafta bildirim gelir | ⬜ |
| Offline mod | İnternet kesilince önbellekten çalışır | ⬜ |

---

## 11. Sık Karşılaşılan Hatalar

| Hata | Neden | Çözüm |
|---|---|---|
| `FirebaseException: [core/no-app]` | Firebase başlatılmamış | `main.dart`'ta `await Firebase.initializeApp()` ekleyin |
| `PlatformException: google-services.json not found` | Android yapılandırma eksik | `flutterfire configure` tekrar çalıştırın |
| `PERMISSION_DENIED` | Firestore kuralları engelliyor | Güvenlik kurallarını kontrol edin |
| `storage/unauthorized` | Storage kuralları engelliyor | Kullanıcının giriş yaptığını doğrulayın |
| `messaging/registration-token-not-registered` | FCM token geçersiz | Token'ı yenileyip Firestore'a güncelleyin |
| `GenerativeAIException: API key not valid` | Gemini API anahtarı hatalı | `--dart-define` ile doğru anahtarı geçin |
| iOS'ta bildirim gelmiyor | APNs sertifikası eksik | Firebase Console'a `.p8` dosyasını yükleyin |

---

## Hızlı Başlangıç Özeti

```bash
# 1. Firebase CLI kurulumu
npm install -g firebase-tools && firebase login

# 2. FlutterFire CLI kurulumu
dart pub global activate flutterfire_cli

# 3. Flutter bağımlılıkları
flutter pub get

# 4. Firebase yapılandırması
flutterfire configure

# 5. Emulator başlat (geliştirme)
firebase emulators:start

# 6. Uygulamayı çalıştır
flutter run --dart-define=GEMINI_API_KEY=your_key_here
```

---

*© Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.*
*ShareSphere — Akıllı Paylaşım Galerisi | v1.0 | Haziran 2025*
