#блок подключения библиотек
from flask import Flask, render_template #это импорт модуля flask и его функции render_template
#блок инициализации приложения
app = Flask(__name__) # это создание объекта класса Flask
#блок определения маршрутов
@app.route('/') # это декоратор, который связывает функцию hello_world с URL-адресом /
def hello_world(): # это функция, которая возвращает строку "Hello, World!"
    #блок формирования ответа
    return render_template("index.html")    # это функция, которая возвращает строку "Hello, World!"
#блок запуска сервера
app.run("0.0.0.0")  # это запуск сервера Flask