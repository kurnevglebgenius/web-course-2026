GET /categories 200 [{"id":1,"name":"Зарплата","type":"income"},{"id":2,"name":"Еда","type":"expense"},{"id":3,"name":"Транспорт","type":"expense"}]
POST /categories 201 {"id":4,"name":"Проверка","type":"expense"}
POST /transactions 400 {"error":"Сумма должна быть больше нуля."}
POST /transactions 400 {"error":"Категория не существует."}
POST /transactions 400 {"error":"Проверьте дату и комментарий."}
POST /transactions 201 {"id":1,"amount":25,"category_id":4,"date":"2026-12-10","comment":"Книги","category":"Проверка","type":"expense"}
GET /transactions?type=expense&category_id=4&from=2026-12-10&to=2026-12-10 200 [{"id":1,"amount":25,"category_id":4,"date":"2026-12-10","comment":"Книги","category":"Проверка","type":"expense"}]
GET /transactions?type=income&category_id=4 200 []
PUT /transactions/1 200 {"id":1,"amount":50,"category_id":4,"date":"2026-12-10","comment":"Книги","category":"Проверка","type":"expense"}
PUT /transactions/999999 404 {"error":"Операция не найдена."}
DELETE /transactions/1 204 ""
DELETE /transactions/1 404 {"error":"Операция не найдена."}
