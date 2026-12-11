# Проверка API через curl

В каждом примере указаны метод, путь, статус и полученное тело. Сервер запущен с временной базой.

```text
GET /categories 200 [{"id":1,"name":"Зарплата","type":"income"},{"id":2,"name":"Еда","type":"expense"},{"id":3,"name":"Транспорт","type":"expense"}]
POST /categories 201 {"id":4,"name":"Books","type":"expense"}
POST /transactions 201 {"id":1,"amount":25,"category_id":4,"date":"2026-12-10","comment":"Books","category":"Books","type":"expense"}
GET /transactions?type=expense&category_id=4&from=2026-12-10&to=2026-12-10 200 [{"id":1,"amount":25,"category_id":4,"date":"2026-12-10","comment":"Books","category":"Books","type":"expense"}]
PUT /transactions/1 200 {"id":1,"amount":50,"category_id":4,"date":"2026-12-10","comment":"Books","category":"Books","type":"expense"}
DELETE /transactions/1 204
```

Дополнительно с помощью HTTP-сценария проверены статус 400 для отрицательной суммы, отсутствующей категории и невозможной даты, а также 404 при изменении или повторном удалении отсутствующей операции.
