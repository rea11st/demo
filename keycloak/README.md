## 🗝 Demo Keycloak Realm

Проект содержит готовую конфигурацию Keycloak Realm для демонстрационных и тестовых целей.
Файл demo-realm-example.json можно импортировать в Keycloak и сразу получить рабочий Realm с пользователями, ролями и клиентом.
В данном проекте для development среды контейнер с Keycloak импортирует этот файл при запуске.

## 🌐 Содержание Realm

Realm: demo

Пользователи:
| 👤 Логин | 📧 Email | 🔑 Пароль | 🏷 Роли |
| -------- | --------------------------------------- | --------- | ------- |
| admin | [admin@test.com](mailto:admin@test.com) | admin | admin |
| user | [user@test.com](mailto:user@test.com) | user | user |

Роли Realm: admin, user

Клиенты:
| 💻 Client ID | 🔒 Тип | 🗝 Секрет | 🌐 Redirect URIs |
| ------------ | ---------------- | -------------- | ---------------- |
| backend | Конфиденциальный | backend-secret | \* |

## 🏗 Структура файла

```bash
demo-realm.json
├─ realm: "demo" # Название Realm
├─ enabled: true # Realm активен
├─ users
│ ├─ admin # Админ с ролью admin
│ └─ user # Обычный пользователь с ролью user
├─ clients
│ └─ backend # Конфиденциальный клиент для OpenID Connect
└─ roles
└─ realm: admin, user # Роли Realm
```

## 🚀 Использование в production

Импорт Realm в Keycloak

1. Создайте файл production-realm.json на основании demo-realm-example.json

2. Запустите Keycloak.

3. Перейдите в админ-панель.

4. Выберите Master Realm → Add Realm → Import.

5. Выберите файл production-realm.json и импортируйте. Либо укажите в docker-compose.yaml путь до файла

```yaml
volumes:
  - ./keycloak:/opt/keycloak/data/import
```

## ⚠️ Пример получения токена (Client backend)

```bash
curl -X POST "http://localhost:8080/realms/demo/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=password" \
  -d "client_id=backend" \
  -d "client_secret=backend-secret" \
  -d "username=admin" \
  -d "password=admin"
```

## ⚠️ Рекомендации

Не использовать реальные пароли и секреты из этого примера в продакшене.

Ограничивайте Redirect URIs для безопасности.

Файл можно расширять: добавлять группы, клиентов, роли и политики доступа.
