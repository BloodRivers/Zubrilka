// Задание 13 ЕГЭ (профиль): банк уравнений для тренажёра.
//
// Поля:
//   equation    — LaTeX без $$, например String.raw`2\sin^2 x - 3\sin x + 1 = 0`
//   interval    — отрезок для отбора корней, например String.raw`[0; 2\pi]` (можно "")
//   reference   — эталонный ответ; его видит только ИИ при проверке
//   explanation — разбор для кнопки «Показать разбор» (Markdown + LaTeX)
//
// Строки обёрнуты в String.raw`…`, поэтому обратный слэш НЕ удваивается: \sin, \pi, \frac.
// В explanation проект понимает \[…\] / \(…\) и $-разметку — обе можно.
//
// Пример записи:
//   {
//     id: 1,
//     equation: String.raw`2\sin^2 x - 3\sin x + 1 = 0`,
//     interval: String.raw`[0; 2\pi]`,
//     reference: String.raw`x = \frac{\pi}{6} + 2\pi k; x = \frac{5\pi}{6} + 2\pi k; x = \frac{\pi}{2} + 2\pi k, k \in \mathbb{Z}. На [0; 2\pi]: \frac{\pi}{6}, \frac{\pi}{2}, \frac{5\pi}{6}.`,
//     explanation: String.raw`Замена $t = \sin x$: $2t^2 - 3t + 1 = 0$, $t = 1$ или $t = \frac{1}{2}$…`,
//   },

export const MATH_EQUATION_BANK = [
  {
    id: 1, // FDA042
    source: "Источник: Открытый банк ФИПИ. Номер: FDA042",
    type: "Смешанное",
    equation: String.raw`\frac{9^{\sin 2x}-3^{2\sqrt{2}\sin x}}{\sqrt{11\sin x}}=0`,
    interval: String.raw`[\frac{7\pi}{2};5\pi]`,
    reference: String.raw`x=\frac{\pi}{4}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{17\pi}{4}.`,
    explanation: String.raw`**1. Область допустимых значений (ОДЗ).**

    Подкоренное выражение должно быть положительным:
    \[
    11\sin x>0\Rightarrow \sin x>0.
    \]

    **2. Приравниваем числитель к нулю.**

    \[
    9^{\sin 2x}=3^{2\sqrt{2}\sin x}
    \]
    \[
    3^{2\sin 2x}=3^{2\sqrt{2}\sin x}
    \]
    \[
    2\sin 2x=2\sqrt{2}\sin x
    \]

    Используем формулу двойного угла:
    \[
    2\cdot2\sin x\cos x=2\sqrt{2}\sin x
    \]
    \[
    2\sin x(2\cos x-\sqrt{2})=0.
    \]

    Из ОДЗ следует \(\sin x>0\), поэтому:
    \[
    \cos x=\frac{\sqrt{2}}{2}.
    \]

    **3. Записываем общее решение.**

    \[
    x=\frac{\pi}{4}+2\pi k,\quad k\in\mathbb Z.
    \]

    **4. Отбираем корни на заданном отрезке.**

    \[
    \frac{7\pi}{2}\leq\frac{\pi}{4}+2\pi k\leq5\pi
    \]

    Подходящее значение \(k=2\).

    \[
    \boxed{x=\frac{17\pi}{4}}
    \]
    ` 
  },

  {
    id: 2, // 638272
    source: "Источник: Открытый банк ФИПИ. Номер: 638272",
    type: "Логарифмическое",
    equation: String.raw`\frac{\log_2^2(\sin x)+\log_2(\sin x)}{2\cos x+\sqrt{3}}=0`,
    interval: String.raw`[0;\frac{3\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{6}+2\pi k\ или\ x=\frac{\pi}{2}+2\pi k;\quad на отрезке:\ x=\frac{\pi}{6},\frac{\pi}{2}.`,
    explanation: String.raw`**1. Область допустимых значений.**

    Аргумент логарифма должен быть положительным:
    \[
    \sin x>0.
    \]

    Знаменатель не должен обращаться в ноль:
    \[
    2\cos x+\sqrt{3}\neq0.
    \]

    **2. Приравниваем числитель к нулю.**

    Обозначим:
    \[
    t=\log_2(\sin x).
    \]

    Получаем:
    \[
    t^2+t=0
    \]
    \[
    t(t+1)=0.
    \]

    Отсюда:
    \[
    \log_2(\sin x)=0
    \quad\text{или}\quad
    \log_2(\sin x)=-1.
    \]

    Следовательно:
    \[
    \sin x=1
    \quad\text{или}\quad
    \sin x=\frac12.
    \]

    **3. Записываем решения.**

    \[
    \sin x=1:
    \quad x=\frac{\pi}{2}+2\pi k.
    \]

    \[
    \sin x=\frac12:
    \quad x=\frac{\pi}{6}+2\pi k
    \quad\text{или}\quad
    x=\frac{5\pi}{6}+2\pi k.
    \]

    **4. Проверяем знаменатель.**

    При \(x=\frac{5\pi}{6}+2\pi k\):
    \[
    2\cos x+\sqrt3=0.
    \]

    Эти корни исключаем.

    **5. Отбираем корни на отрезке.**

    \[
    \boxed{x=\frac{\pi}{6};\frac{\pi}{2}}
    \]
    ` 
  },

  {
    id: 3, // 617B18
    source: "Источник: Открытый банк ФИПИ. Номер: 617B18",
    type: "Смешанное",
    equation: String.raw`8\cdot16^{\sin^2 x}-2\cdot4^{\cos 2x}=63`,
    interval: String.raw`[\frac{7\pi}{2};5\pi]`,
    reference: String.raw`x=\frac{\pi}{3}+\pi k\ или\ x=\frac{2\pi}{3}+\pi k;\quad на отрезке:\ x=\frac{11\pi}{3},\frac{13\pi}{3},\frac{14\pi}{3}.`,
    explanation: String.raw`**1. Преобразуем степени.**

    Используем формулу:
    \[
    \cos 2x=1-2\sin^2x.
    \]

    Сделаем замену:
    \[
    t=4^{2\sin^2x},\quad t>0.
    \]

    Тогда:
    \[
    16^{\sin^2x}=t,
    \]
    \[
    4^{\cos 2x}
    =4^{1-2\sin^2x}
    =\frac4t.
    \]

    **2. Получаем квадратное уравнение.**

    \[
    8t-\frac8t=63
    \]
    \[
    8t^2-63t-8=0.
    \]

    \[
    D=3969+256=4225=65^2.
    \]

    \[
    t_1=8,\quad t_2=-\frac18.
    \]

    Учитываем \(t>0\):
    \[
    4^{2\sin^2x}=8.
    \]

    \[
    2\sin^2x=\frac32
    \]
    \[
    \sin^2x=\frac34.
    \]

    **3. Решаем тригонометрическое уравнение.**

    \[
    \sin x=\pm\frac{\sqrt3}{2}.
    \]

    Общее решение:
    \[
    x=\frac{\pi}{3}+\pi k
    \]
    или
    \[
    x=\frac{2\pi}{3}+\pi k,
    \quad k\in\mathbb Z.
    \]

    **4. Отбираем корни на отрезке.**

    \[
    \frac{7\pi}{2}\leq x\leq5\pi.
    \]

    Получаем:
    \[
    \boxed{x=\frac{11\pi}{3};\frac{13\pi}{3};\frac{14\pi}{3}}
    \]
    ` 
  },

  {
    id: 4, // AD8FD9
    source: "Источник: Открытый банк ФИПИ. Номер: AD8FD9",
    type: "Смешанное",
    equation: String.raw`4\cdot16^{\sin^2 x}-6\cdot4^{\cos 2x}=29`,
    interval: String.raw`[\frac{3\pi}{2};3\pi]`,
    reference: String.raw`x=\frac{\pi}{3}+\pi k\ или\ x=\frac{2\pi}{3}+\pi k;\quad на отрезке:\ x=\frac{5\pi}{3},\frac{7\pi}{3},\frac{8\pi}{3}.`,
    explanation: String.raw`**1. Выполняем замену.**

    Используем:
    \[
    \cos 2x=1-2\sin^2x.
    \]

    Пусть:
    \[
    t=4^{2\sin^2x},\quad t>0.
    \]

    Тогда:
    \[
    16^{\sin^2x}=t,
    \quad
    4^{\cos 2x}=\frac4t.
    \]

    **2. Получаем квадратное уравнение.**

    \[
    4t-\frac{24}{t}=29
    \]
    \[
    4t^2-29t-24=0.
    \]

    \[
    D=841+384=1225=35^2.
    \]

    \[
    t_1=8,\quad t_2=-\frac34.
    \]

    Так как \(t>0\), оставляем:
    \[
    4^{2\sin^2x}=8.
    \]

    \[
    \sin^2x=\frac34.
    \]

    **3. Решаем тригонометрическое уравнение.**

    \[
    \sin x=\pm\frac{\sqrt3}{2}.
    \]

    Отсюда:
    \[
    x=\frac{\pi}{3}+\pi k
    \]
    или
    \[
    x=\frac{2\pi}{3}+\pi k.
    \]

    **4. Отбираем корни на отрезке.**

    \[
    \frac{3\pi}{2}\leq x\leq3\pi.
    \]

    Получаем:
    \[
    \boxed{x=\frac{5\pi}{3};\frac{7\pi}{3};\frac{8\pi}{3}}
    \]
    ` 
  },

  {
    id: 5, // A6BC58
    source: "Источник: Открытый банк ФИПИ. Номер: A6BC58",
    type: "Смешанное",
    equation: String.raw`\frac{4^{\sin 2x}-2^{2\sqrt{3}\sin x}}{\sqrt{7\sin x}}=0`,
    interval: String.raw`[-\frac{13\pi}{2};-5\pi]`,
    reference: String.raw`x=\frac{\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{35\pi}{6}.`,
    explanation: String.raw`**1. Область допустимых значений.**

    \[
    7\sin x>0
    \]
    \[
    \sin x>0.
    \]

    **2. Приравниваем числитель к нулю.**

    \[
    4^{\sin 2x}=2^{2\sqrt3\sin x}.
    \]

    Приводим к основанию 2:
    \[
    2^{2\sin 2x}=2^{2\sqrt3\sin x}.
    \]

    Приравниваем показатели:
    \[
    2\sin 2x=2\sqrt3\sin x.
    \]

    Используем формулу двойного угла:
    \[
    4\sin x\cos x=2\sqrt3\sin x.
    \]

    \[
    2\sin x(2\cos x-\sqrt3)=0.
    \]

    Из ОДЗ следует \(\sin x>0\), поэтому:
    \[
    \cos x=\frac{\sqrt3}{2}.
    \]

    **3. Записываем общее решение с учётом ОДЗ.**

    \[
    x=\frac{\pi}{6}+2\pi k,\quad k\in\mathbb Z.
    \]

    **4. Отбираем корни на отрезке.**

    \[
    -\frac{13\pi}{2}
    \leq\frac{\pi}{6}+2\pi k
    \leq-5\pi.
    \]

    Подходящее значение \(k=-3\).

    \[
    \boxed{x=-\frac{35\pi}{6}}
    \]
    ` 
  },

  {
    id: 6, // B2FAAF
    source: "Источник: Открытый банк ФИПИ. Номер: B2FAAF",
    type: "Логарифмическое",
    equation: String.raw`\frac{\log_2^2(\sin x)+\log_2(\sin x)}{2\cos x-\sqrt{3}}=0`,
    interval: String.raw`[\frac{\pi}{2};2\pi]`,
    reference: String.raw`x=\frac{\pi}{2}+2\pi k\ или\ x=\frac{5\pi}{6}+2\pi k;\quad на отрезке:\ x=\frac{\pi}{2},\frac{5\pi}{6}.`,
    explanation: String.raw`**1. Область допустимых значений.**

    \[
    \sin x>0,
    \]
    \[
    2\cos x-\sqrt3\neq0.
    \]

    **2. Приравниваем числитель к нулю.**

    Сделаем замену:
    \[
    t=\log_2(\sin x).
    \]

    \[
    t^2+t=0
    \]
    \[
    t(t+1)=0.
    \]

    Следовательно:
    \[
    \log_2(\sin x)=0
    \quad\text{или}\quad
    \log_2(\sin x)=-1.
    \]

    Получаем:
    \[
    \sin x=1
    \quad\text{или}\quad
    \sin x=\frac12.
    \]

    **3. Записываем решения.**

    \[
    x=\frac{\pi}{2}+2\pi k
    \]

    или:
    \[
    x=\frac{\pi}{6}+2\pi k,
    \quad
    x=\frac{5\pi}{6}+2\pi k.
    \]

    **4. Проверяем знаменатель.**

    \[
    2\cos x-\sqrt3=0
    \]
    \[
    \cos x=\frac{\sqrt3}{2}.
    \]

    Корни вида \(x=\frac{\pi}{6}+2\pi k\) исключаются.

    **5. Отбираем корни на отрезке.**

    На заданном отрезке остаются:
    \[
    \boxed{x=\frac{\pi}{2};\frac{5\pi}{6}}
    \]
    ` 
  },

  {
    id: 7, // F22045
    source: "Источник: Открытый банк ФИПИ. Номер: F22045",
    type: "Показательное",
    equation: String.raw`8^x-3\cdot2^{x+2}+2^{5-x}=0`,
    interval: String.raw`[\log_4 5;\sqrt3]`,
    reference: String.raw`x=1\ или\ x=\frac32;\quad на отрезке:\ x=\frac32.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

    Обозначим:
    \[
    t=2^x,\quad t>0.
    \]

    Тогда:
    \[
    8^x=t^3,
    \]
    \[
    2^{x+2}=4t,
    \]
    \[
    2^{5-x}=\frac{32}{t}.
    \]

    **2. Получаем уравнение.**

    \[
    t^3-12t+\frac{32}{t}=0.
    \]

    Умножаем на \(t\):
    \[
    t^4-12t^2+32=0.
    \]

    Выполняем вторую замену:
    \[
    y=t^2>0.
    \]

    \[
    y^2-12y+32=0.
    \]

    \[
    (y-4)(y-8)=0.
    \]

    Следовательно:
    \[
    t^2=4\quad\text{или}\quad t^2=8.
    \]

    Возвращаемся к \(x\):
    \[
    4^x=4\quad\text{или}\quad4^x=8.
    \]

    Получаем:
    \[
    x=1\quad\text{или}\quad x=\frac32.
    \]

    **3. Отбираем корни на отрезке.**

    \[
    1<\log_4 5<\frac32<\sqrt3.
    \]

    Корень \(x=1\) не принадлежит отрезку.

    \[
    \boxed{x=\frac32}
    \]
    ` 
  },

  {
    id: 8, // 1CAE46
    source: "Источник: Открытый банк ФИПИ. Номер: 1CAE46",
    type: "Смешанное",
    equation: String.raw`16^{\sin x}+16^{\sin(x+\pi)}=\frac{17}{4}`,
    interval: String.raw`[\frac{3\pi}{2};3\pi]`,
    reference: String.raw`x=\frac{\pi}{6}+2\pi k;\frac{5\pi}{6}+2\pi k;\frac{7\pi}{6}+2\pi k;\frac{11\pi}{6}+2\pi k;\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{11\pi}{6},\frac{13\pi}{6},\frac{17\pi}{6}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

    \[
    \sin(x+\pi)=-\sin x.
    \]

    Поэтому:
    \[
    16^{\sin x}+16^{-\sin x}=\frac{17}{4}.
    \]

    **2. Выполняем замену.**

    Пусть:
    \[
    t=16^{\sin x},\quad t>0.
    \]

    Тогда:
    \[
    t+\frac1t=\frac{17}{4}.
    \]

    Умножаем на \(4t\):
    \[
    4t^2-17t+4=0.
    \]

    \[
    D=289-64=225=15^2.
    \]

    \[
    t_1=4,\quad t_2=\frac14.
    \]

    **3. Возвращаемся к исходной переменной.**

    \[
    16^{\sin x}=4
    \quad\text{или}\quad
    16^{\sin x}=\frac14.
    \]

    Получаем:
    \[
    \sin x=\frac12
    \quad\text{или}\quad
    \sin x=-\frac12.
    \]

    **4. Записываем общие решения.**

    \[
    \sin x=\frac12:
    \]
    \[
    x=\frac{\pi}{6}+2\pi k
    \quad\text{или}\quad
    x=\frac{5\pi}{6}+2\pi k.
    \]

    \[
    \sin x=-\frac12:
    \]
    \[
    x=\frac{7\pi}{6}+2\pi k
    \quad\text{или}\quad
    x=\frac{11\pi}{6}+2\pi k.
    \]

    **5. Отбираем корни на отрезке.**

    \[
    \boxed{x=\frac{11\pi}{6};
    \frac{13\pi}{6};
    \frac{17\pi}{6}}
    \]
    ` 
  },

  {
    id: 9, // A1A34D
    source: "Источник: Открытый банк ФИПИ. Номер: A1A34D",
    type: "Тригонометрическое",
    equation: String.raw`\sin 2x+\sqrt{2}\cos(x+\pi)=0`,
    interval: String.raw`[3\pi;\frac{9\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=\frac{\pi}{4}+2\pi k;\ x=\frac{3\pi}{4}+2\pi k;\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{7\pi}{2},\frac{17\pi}{4},\frac{9\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

    \[
    \cos(x+\pi)=-\cos x.
    \]

    Подставляем:
    \[
    \sin 2x-\sqrt2\cos x=0.
    \]

    **2. Применяем формулу двойного угла.**

    \[
    2\sin x\cos x-\sqrt2\cos x=0.
    \]

    Выносим общий множитель:
    \[
    \cos x(2\sin x-\sqrt2)=0.
    \]

    **3. Решаем два уравнения.**

    Первый случай:
    \[
    \cos x=0
    \]
    \[
    x=\frac{\pi}{2}+\pi k.
    \]

    Второй случай:
    \[
    2\sin x-\sqrt2=0
    \]
    \[
    \sin x=\frac{\sqrt2}{2}.
    \]

    Отсюда:
    \[
    x=\frac{\pi}{4}+2\pi k
    \]
    или
    \[
    x=\frac{3\pi}{4}+2\pi k.
    \]

    **4. Отбираем корни на отрезке.**

    \[
    3\pi\leq x\leq\frac{9\pi}{2}.
    \]

    Из первой серии:
    \[
    x=\frac{7\pi}{2},\quad x=\frac{9\pi}{2}.
    \]

    Из второй серии:
    \[
    x=\frac{17\pi}{4}.
    \]

    \[
    \boxed{x=\frac{7\pi}{2};
    \frac{17\pi}{4};
    \frac{9\pi}{2}}
    \]
    ` 
  },

  {
    id: 10, // 0448F1
    source: "Источник: Открытый банк ФИПИ. Номер: 0448F1",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x+\cos(-x)=0`,
    interval: String.raw`[-\frac{7\pi}{2};-2\pi]`,
    reference: String.raw`x=\pm\frac{\pi}{3}+2\pi k\ или\ x=\pi+2\pi k;\quad на отрезке:\ x=-3\pi;-\frac{7\pi}{3}.`,
    explanation: String.raw`**1. Применяем формулу чётности косинуса.**

    \[
    \cos(-x)=\cos x.
    \]

    Получаем:
    \[
    \cos 2x+\cos x=0.
    \]

    **2. Применяем формулу двойного угла.**

    \[
    2\cos^2x-1+\cos x=0.
    \]

    Выполняем замену:
    \[
    t=\cos x.
    \]

    Получаем квадратное уравнение:
    \[
    2t^2+t-1=0.
    \]

    Раскладываем на множители:
    \[
    (2t-1)(t+1)=0.
    \]

    Следовательно:
    \[
    \cos x=\frac12
    \quad\text{или}\quad
    \cos x=-1.
    \]

    **3. Записываем общие решения.**

    Для первого уравнения:
    \[
    x=\pm\frac{\pi}{3}+2\pi k.
    \]

    Для второго:
    \[
    x=\pi+2\pi k.
    \]

    **4. Отбираем корни на отрезке.**

    \[
    -\frac{7\pi}{2}\leq x\leq-2\pi.
    \]

    Подходят:
    \[
    x=-\frac{7\pi}{3}
    \quad\text{и}\quad
    x=-3\pi.
    \]

    \[
    \boxed{x=-3\pi;-\frac{7\pi}{3}}
    \]
    `
  },
  {
    id: 11, // 5c5cF2
    source: "Источник: Открытый банк ФИПИ. Номер: 5c5cF2",
    type: "Тригонометрическое",
    equation: String.raw`2\sin(x-\frac{\pi}{4})+2\sqrt{2}\cos(\frac{\pi}{2}+x)=0`,
    interval: String.raw`[-4\pi;-\frac{5\pi}{2}]`,
    reference: String.raw`x=-\frac{\pi}{4}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{13\pi}{4}.`,
    explanation: String.raw`**1. Раскрываем тригонометрические функции суммы.**

    \[
    2\sin(x-\frac{\pi}{4})
    =\sqrt2(\sin x-\cos x)
    \]

    \[
    2\sqrt2\cos(\frac{\pi}{2}+x)
    =-2\sqrt2\sin x
    \]

    **2. Подставляем в исходное уравнение.**

    \[
    \sqrt2(\sin x-\cos x)-2\sqrt2\sin x=0
    \]

    \[
    -\sqrt2(\sin x+\cos x)=0
    \]

    \[
    \sin x+\cos x=0
    \]

    **3. Решаем тригонометрическое уравнение.**

    \[
    \tan x=-1
    \]

    \[
    x=-\frac{\pi}{4}+\pi k,\quad k\in\mathbb Z
    \]

    **4. Отбираем корни на отрезке.**

    \[
    -4\pi\leq-\frac{\pi}{4}+\pi k
    \leq-\frac{5\pi}{2}
    \]

    Подходящее значение: \(k=-3\).

    \[
    \boxed{x=-\frac{13\pi}{4}}
    \]
    `
  },

  {
    id: 12, // 913eF3
    source: "Источник: Открытый банк ФИПИ. Номер: 913eF3",
    type: "Тригонометрическое",
    equation: String.raw`\sin 2x+2\sqrt2\cos(x-\frac{\pi}{4})+1=0`,
    interval: String.raw`[-\frac{15\pi}{2};-6\pi]`,
    reference: String.raw`x=-\frac{\pi}{4}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{29\pi}{4};-\frac{25\pi}{4}.`,
    explanation: String.raw`**1. Преобразуем косинус суммы.**

    \[
    2\sqrt2\cos(x-\frac{\pi}{4})
    =2(\cos x+\sin x)
    \]

    Получаем:

    \[
    \sin 2x+2\sin x+2\cos x+1=0
    \]

    **2. Выполняем замену.**

    Пусть:

    \[
    t=\sin x+\cos x
    \]

    Используем тождество:

    \[
    t^2=1+\sin 2x
    \]

    Тогда:

    \[
    t^2-1+2t+1=0
    \]

    \[
    t^2+2t=0
    \]

    \[
    t(t+2)=0
    \]

    Поскольку:

    \[
    -\sqrt2\leq t\leq\sqrt2
    \]

    значение \(t=-2\) невозможно.

    Остаётся:

    \[
    \sin x+\cos x=0
    \]

    **3. Записываем общее решение.**

    \[
    x=-\frac{\pi}{4}+\pi k,\quad k\in\mathbb Z
    \]

    **4. Отбираем корни на отрезке.**

    Подходят значения \(k=-7\) и \(k=-6\).

    \[
    \boxed{x=-\frac{29\pi}{4};-\frac{25\pi}{4}}
    \]
    `
  },

  {
    id: 13, // EE74FD
    source: "Источник: Открытый банк ФИПИ. Номер: EE74FD",
    type: "Показательное",
    equation: String.raw`8^x-9\cdot2^{x+1}+2^{5-x}=0`,
    interval: String.raw`[\log_5 2;\log_5 20]`,
    reference: String.raw`x=\frac12\ или\ x=2;\quad на отрезке:\ x=\frac12.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

    Пусть:

    \[
    t=2^x,\quad t>0
    \]

    Тогда:

    \[
    8^x=t^3
    \]

    \[
    9\cdot2^{x+1}=18t
    \]

    \[
    2^{5-x}=\frac{32}{t}
    \]

    **2. Получаем уравнение.**

    \[
    t^3-18t+\frac{32}{t}=0
    \]

    Умножаем на \(t\):

    \[
    t^4-18t^2+32=0
    \]

    Выполняем замену:

    \[
    y=t^2
    \]

    \[
    y^2-18y+32=0
    \]

    \[
    (y-16)(y-2)=0
    \]

    Следовательно:

    \[
    t=4\quad\text{или}\quad t=\sqrt2
    \]

    **3. Возвращаемся к переменной \(x\).**

    \[
    2^x=4\quad\text{или}\quad2^x=\sqrt2
    \]

    \[
    x=2\quad\text{или}\quad x=\frac12
    \]

    **4. Отбираем корни на отрезке.**

    \[
    \log_5 2<\frac12<\log_5 20
    \]

    \[
    \log_5 20<2
    \]

    Поэтому \(x=2\) исключается.

    \[
    \boxed{x=\frac12}
    \]
    `
  },

  {
    id: 14, // 6671FD
    source: "Источник: Открытый банк ФИПИ. Номер: 6671FD",
    type: "Тригонометрическое",
    equation: String.raw`2\sin(x+\frac{\pi}{6})-2\sqrt3\cos^2x=\cos x-2\sqrt3`,
    interval: String.raw`[-\frac{5\pi}{2};-\pi]`,
    reference: String.raw`x=\pi k;\ x=-\frac{\pi}{6}+2\pi k;\ x=\frac{7\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{13\pi}{6};-2\pi;-\pi.`,
    explanation: String.raw`**1. Раскрываем синус суммы.**

    \[
    2\sin(x+\frac{\pi}{6})
    =\sqrt3\sin x+\cos x
    \]

    Подставляем:

    \[
    \sqrt3\sin x+\cos x-2\sqrt3\cos^2x
    =\cos x-2\sqrt3
    \]

    Сокращаем \(\cos x\):

    \[
    \sqrt3\sin x-2\sqrt3\cos^2x=-2\sqrt3
    \]

    Делим на \(\sqrt3\):

    \[
    \sin x-2\cos^2x=-2
    \]

    **2. Применяем основное тригонометрическое тождество.**

    \[
    \cos^2x=1-\sin^2x
    \]

    \[
    \sin x-2(1-\sin^2x)=-2
    \]

    \[
    2\sin^2x+\sin x=0
    \]

    \[
    \sin x(2\sin x+1)=0
    \]

    **3. Решаем два уравнения.**

    Первый случай:

    \[
    \sin x=0
    \]

    \[
    x=\pi k
    \]

    Второй случай:

    \[
    \sin x=-\frac12
    \]

    \[
    x=-\frac{\pi}{6}+2\pi k
    \]

    или:

    \[
    x=\frac{7\pi}{6}+2\pi k
    \]

    **4. Отбираем корни на отрезке.**

    Из первой серии подходят:

    \[
    x=-2\pi,\quad x=-\pi
    \]

    Из второй серии подходит:

    \[
    x=-\frac{13\pi}{6}
    \]

    \[
    \boxed{x=-\frac{13\pi}{6};-2\pi;-\pi}
    \]
    `
  },

  {
    id: 15, // 8413F6
    source: "Источник: Открытый банк ФИПИ. Номер: 8413F6",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x+\sqrt3\sin(\frac{\pi}{2}+x)+1=0`,
    interval: String.raw`[-3\pi;-\frac{3\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=\frac{5\pi}{6}+2\pi k;\ x=\frac{7\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{17\pi}{6};-\frac{5\pi}{2};-\frac{3\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулы приведения.**

    \[
    \sin(\frac{\pi}{2}+x)=\cos x
    \]

    \[
    \cos 2x=2\cos^2x-1
    \]

    Подставляем:

    \[
    2\cos^2x-1+\sqrt3\cos x+1=0
    \]

    **2. Выносим общий множитель.**

    \[
    2\cos^2x+\sqrt3\cos x=0
    \]

    \[
    \cos x(2\cos x+\sqrt3)=0
    \]

    **3. Решаем два уравнения.**

    Первый случай:

    \[
    \cos x=0
    \]

    \[
    x=\frac{\pi}{2}+\pi k
    \]

    Второй случай:

    \[
    \cos x=-\frac{\sqrt3}{2}
    \]

    \[
    x=\frac{5\pi}{6}+2\pi k
    \]

    или:

    \[
    x=\frac{7\pi}{6}+2\pi k
    \]

    **4. Отбираем корни на отрезке.**

    Из первого семейства:

    \[
    x=-\frac{5\pi}{2};-\frac{3\pi}{2}
    \]

    Из второго семейства:

    \[
    x=-\frac{17\pi}{6}
    \]

    \[
    \boxed{x=-\frac{17\pi}{6};-\frac{5\pi}{2};-\frac{3\pi}{2}}
    \]
    `
  },

  {
    id: 16, // 54D407
    source: "Источник: Открытый банк ФИПИ. Номер: 54D407",
    type: "Смешанное",
    equation: String.raw`16^{\sin x}-6\cdot4^{\sin x}+8=0`,
    interval: String.raw`[-5\pi;-\frac{7\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{6}+2\pi k;\ x=\frac{5\pi}{6}+2\pi k;\ x=\frac{\pi}{2}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{23\pi}{6};-\frac{7\pi}{2}.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

    Пусть:

    \[
    t=4^{\sin x},\quad t>0
    \]

    Тогда:

    \[
    16^{\sin x}=t^2
    \]

    Получаем:

    \[
    t^2-6t+8=0
    \]

    **2. Решаем квадратное уравнение.**

    \[
    (t-2)(t-4)=0
    \]

    \[
    t=2\quad\text{или}\quad t=4
    \]

    **3. Возвращаемся к исходной переменной.**

    \[
    4^{\sin x}=2
    \quad\text{или}\quad
    4^{\sin x}=4
    \]

    Следовательно:

    \[
    \sin x=\frac12
    \quad\text{или}\quad
    \sin x=1
    \]

    Решения:

    \[
    \sin x=\frac12:
    \]

    \[
    x=\frac{\pi}{6}+2\pi k
    \]

    \[
    x=\frac{5\pi}{6}+2\pi k
    \]

    Для второго уравнения:

    \[
    x=\frac{\pi}{2}+2\pi k
    \]

    **4. Отбираем корни на отрезке.**

    Подходящие значения:

    \[
    x=-\frac{23\pi}{6}
    \]

    \[
    x=-\frac{7\pi}{2}
    \]

    \[
    \boxed{x=-\frac{23\pi}{6};-\frac{7\pi}{2}}
    \]
    `
  },

  {
    id: 17, // 3BB500
    source: "Источник: Открытый банк ФИПИ. Номер: 3BB500",
    type: "Тригонометрическое",
    equation: String.raw`2\sin^2(\frac{\pi}{2}-x)+\sin 2x=0`,
    interval: String.raw`[3\pi;\frac{9\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=-\frac{\pi}{4}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{7\pi}{2};\frac{15\pi}{4};\frac{9\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулы приведения.**

    \[
    \sin(\frac{\pi}{2}-x)=\cos x
    \]

    Подставляем:

    \[
    2\cos^2x+\sin 2x=0
    \]

    **2. Применяем формулу двойного угла.**

    \[
    2\cos^2x+2\sin x\cos x=0
    \]

    Выносим общий множитель:

    \[
    2\cos x(\cos x+\sin x)=0
    \]

    **3. Решаем два уравнения.**

    Первый случай:

    \[
    \cos x=0
    \]

    \[
    x=\frac{\pi}{2}+\pi k
    \]

    Второй случай:

    \[
    \cos x+\sin x=0
    \]

    \[
    x=-\frac{\pi}{4}+\pi k
    \]

    **4. Отбираем корни на отрезке.**

    Из первого семейства:

    \[
    x=\frac{7\pi}{2};\frac{9\pi}{2}
    \]

    Из второго семейства:

    \[
    x=\frac{15\pi}{4}
    \]

    \[
    \boxed{x=\frac{7\pi}{2};\frac{15\pi}{4};\frac{9\pi}{2}}
    \]
    `
  },

  {
    id: 18, // 712A7B
    source: "Источник: Открытый банк ФИПИ. Номер: 712A7B",
    type: "Тригонометрическое",
    equation: String.raw`\sqrt2\sin(x+\frac{\pi}{4})+2\sin^2x=\sin x+2`,
    interval: String.raw`[2\pi;\frac{7\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=\pm\frac{\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{7\pi}{3};\frac{5\pi}{2};\frac{7\pi}{2}.`,
    explanation: String.raw`**1. Раскрываем синус суммы.**

    \[
    \sqrt2\sin(x+\frac{\pi}{4})
    =\sin x+\cos x
    \]

    Подставляем:

    \[
    \sin x+\cos x+2\sin^2x=\sin x+2
    \]

    Сокращаем \(\sin x\):

    \[
    \cos x+2\sin^2x=2
    \]

    **2. Применяем основное тригонометрическое тождество.**

    \[
    \sin^2x=1-\cos^2x
    \]

    \[
    \cos x+2(1-\cos^2x)=2
    \]

    \[
    \cos x-2\cos^2x=0
    \]

    \[
    \cos x(1-2\cos x)=0
    \]

    **3. Решаем два уравнения.**

    Первый случай:

    \[
    \cos x=0
    \]

    \[
    x=\frac{\pi}{2}+\pi k
    \]

    Второй случай:

    \[
    \cos x=\frac12
    \]

    \[
    x=\pm\frac{\pi}{3}+2\pi k
    \]

    **4. Отбираем корни на отрезке.**

    Из первого семейства:

    \[
    x=\frac{5\pi}{2};\frac{7\pi}{2}
    \]

    Из второго семейства:

    \[
    x=\frac{7\pi}{3}
    \]

    \[
    \boxed{x=\frac{7\pi}{3};\frac{5\pi}{2};\frac{7\pi}{2}}
    \]
    `
  },

  {
    id: 19, // 209e7e
    source: "Источник: Открытый банк ФИПИ. Номер: 209e7e",
    type: "Тригонометрическое",
    equation: String.raw`2\cos x-2\sqrt3\cos(-x)-4\sin^2x=\sqrt3-4`,
    interval: String.raw`[2\pi;\frac{7\pi}{2}]`,
    reference: String.raw`x=\pm\frac{\pi}{6}+2\pi k;\ x=\pm\frac{2\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{13\pi}{6};\frac{8\pi}{3};\frac{10\pi}{3}.`,
    explanation: String.raw`**1. Применяем чётность косинуса.**

    \[
    \cos(-x)=\cos x
    \]

    Подставляем:

    \[
    2\cos x-2\sqrt3\cos x-4\sin^2x
    =\sqrt3-4
    \]

    **2. Применяем основное тригонометрическое тождество.**

    Обозначим:

    \[
    t=\cos x
    \]

    Тогда:

    \[
    \sin^2x=1-t^2
    \]

    Получаем:

    \[
    2t-2\sqrt3t-4(1-t^2)=\sqrt3-4
    \]

    Раскрываем скобки и приводим подобные:

    \[
    4t^2+2(1-\sqrt3)t-\sqrt3=0
    \]

    **3. Решаем квадратное уравнение.**

    \[
    D=16+8\sqrt3
    \]

    \[
    \sqrt D=2(\sqrt3+1)
    \]

    Корни:

    \[
    t_1=\frac{\sqrt3}{2}
    \]

    \[
    t_2=-\frac12
    \]

    Следовательно:

    \[
    \cos x=\frac{\sqrt3}{2}
    \quad\text{или}\quad
    \cos x=-\frac12
    \]

    **4. Записываем общие решения.**

    Для первого уравнения:

    \[
    x=\pm\frac{\pi}{6}+2\pi k
    \]

    Для второго:

    \[
    x=\pm\frac{2\pi}{3}+2\pi k
    \]

    **5. Отбираем корни на отрезке.**

    Получаем:

    \[
    x=\frac{13\pi}{6}
    \]

    \[
    x=\frac{8\pi}{3};\frac{10\pi}{3}
    \]

    \[
    \boxed{x=\frac{13\pi}{6};\frac{8\pi}{3};\frac{10\pi}{3}}
    \]
    `
  },

  {
    id: 20, // D1D574
    source: "Источник: Открытый банк ФИПИ. Номер: D1D574",
    type: "Показательное",
    equation: String.raw`27^x-4\cdot3^{x+2}+3^{5-x}=0`,
    interval: String.raw`[\log_7 4;\log_7 16]`,
    reference: String.raw`x=1\ или\ x=\frac32;\quad на отрезке:\ x=1.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

    Пусть:

    \[
    t=3^x,\quad t>0
    \]

    Тогда:

    \[
    27^x=t^3
    \]

    \[
    4\cdot3^{x+2}=36t
    \]

    \[
    3^{5-x}=\frac{243}{t}
    \]

    **2. Получаем уравнение.**

    \[
    t^3-36t+\frac{243}{t}=0
    \]

    Умножаем на \(t\):

    \[
    t^4-36t^2+243=0
    \]

    Выполняем замену:

    \[
    y=t^2
    \]

    \[
    y^2-36y+243=0
    \]

    **3. Решаем квадратное уравнение.**

    \[
    D=36^2-4\cdot243=324
    \]

    \[
    y_1=\frac{36+18}{2}=27
    \]

    \[
    y_2=\frac{36-18}{2}=9
    \]

    Возвращаемся к \(t\):

    \[
    t^2=27\quad\text{или}\quad t^2=9
    \]

    **4. Возвращаемся к переменной \(x\).**

    \[
    3^{2x}=27
    \quad\text{или}\quad
    3^{2x}=9
    \]

    Следовательно:

    \[
    x=\frac32\quad\text{или}\quad x=1
    \]

    **5. Отбираем корни на отрезке.**

    \[
    \log_7 4<1<\log_7 16
    \]

    При этом:

    \[
    \log_7 16<\frac32
    \]

    Поэтому \(x=\frac32\) исключается.

    \[
    \boxed{x=1}
    \]
    `
  },
  {
    id: 21, // 5AC7DD
    source: "Источник: Открытый банк ФИПИ. Номер: 5AC7DD",
    type: 'Тригонометрическое',
    equation: String.raw`2\cos(x-\frac{\pi}{4})-2\sqrt2\sin(\frac{\pi}{2}+x)=0`,
    interval: String.raw`[-\frac{17\pi}{2};-7\pi]`,
    reference: String.raw`x=\frac{\pi}{4}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{31\pi}{4}.`,
    explanation: String.raw`**1. Раскрываем формулы приведения и сложения.**

\[
2\cos(x-\frac{\pi}{4})
=\sqrt2(\cos x+\sin x)
\]

\[
\sin(\frac{\pi}{2}+x)=\cos x
\]

Подставляем:

\[
\sqrt2(\cos x+\sin x)-2\sqrt2\cos x=0
\]

**2. Упрощаем уравнение.**

\[
\sin x-\cos x=0
\]

\[
\tan x=1
\]

**3. Записываем общее решение.**

\[
x=\frac{\pi}{4}+\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни.**

\[
-\frac{17\pi}{2}\leq\frac{\pi}{4}+\pi k\leq-7\pi
\]

Получаем \(k=-8\).

\[
\boxed{x=-\frac{31\pi}{4}}
    \]
    `
  },

  {
    id: 22, // C4507A
    source: "Источник: Открытый банк ФИПИ. Номер: C4507A",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin^3x=\sqrt2\cos^2x+2\sin x`,
    interval: String.raw`[-4\pi;-\frac{5\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+2\pi k;\ x=\frac{3\pi}{2}+2\pi k;\ x=\frac{5\pi}{4}+2\pi k;\ x=\frac{7\pi}{4}+2\pi k;\quad на отрезке:\ x=-\frac{7\pi}{2};-\frac{11\pi}{4};-\frac{5\pi}{2}.`,
    explanation: String.raw`**1. Используем основное тригонометрическое тождество.**

\[
\cos^2x=1-\sin^2x
\]

Подставляем:

\[
2\sin^3x=\sqrt2(1-\sin^2x)+2\sin x
\]

Переносим всё в левую часть:

\[
2\sin^3x+\sqrt2\sin^2x-2\sin x-\sqrt2=0
\]

**2. Выполняем группировку.**

\[
2\sin x(\sin^2x-1)+
\sqrt2(\sin^2x-1)=0
\]

\[
(\sin^2x-1)(2\sin x+\sqrt2)=0
\]

\[
(\sin x-1)(\sin x+1)(2\sin x+\sqrt2)=0
\]

**3. Решаем три уравнения.**

\[
\sin x=1
\Rightarrow x=\frac{\pi}{2}+2\pi k
\]

\[
\sin x=-1
\Rightarrow x=\frac{3\pi}{2}+2\pi k
\]

\[
\sin x=-\frac{\sqrt2}{2}
\]

\[
x=\frac{5\pi}{4}+2\pi k
\quad\text{или}\quad
x=\frac{7\pi}{4}+2\pi k
\]

**4. Отбираем корни.**

На отрезке остаются:

\[
\boxed{x=-\frac{7\pi}{2};
-\frac{11\pi}{4};
-\frac{5\pi}{2}}
    \]
    `
  },

  {
    id: 23, // 92FD74
    source: "Источник: Открытый банк ФИПИ. Номер: 92FD74",
    type: 'Смешанное',
    equation: String.raw`\log_9(3^{2x}+5\sqrt2\sin x-6\cos^2x-2)=x`,
    interval: String.raw`[-2\pi;-\frac{\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{4}+2\pi k;\ x=\frac{3\pi}{4}+2\pi k;\quad на отрезке:\ x=-\frac{7\pi}{4};-\frac{5\pi}{4}.`,
    explanation: String.raw`**1. Переходим от логарифма к показательному уравнению.**

\[
3^{2x}+5\sqrt2\sin x-6\cos^2x-2=9^x
\]

Поскольку \(3^{2x}=9^x\), сокращаем одинаковые слагаемые:

\[
5\sqrt2\sin x-6\cos^2x-2=0
\]

**2. Используем основное тригонометрическое тождество.**

\[
\cos^2x=1-\sin^2x
\]

\[
5\sqrt2\sin x-6(1-\sin^2x)-2=0
\]

\[
6\sin^2x+5\sqrt2\sin x-8=0
\]

**3. Решаем квадратное уравнение.**

Обозначим \(t=\sin x\).

\[
6t^2+5\sqrt2t-8=0
\]

\[
D=50+192=242=121\cdot2
\]

\[
t_1=\frac{\sqrt2}{2},
\qquad
t_2=-\frac{4\sqrt2}{3}
\]

Второй корень не подходит, поскольку \(|\sin x|\leq1\).

**4. Решаем тригонометрическое уравнение.**

\[
\sin x=\frac{\sqrt2}{2}
\]

\[
x=\frac{\pi}{4}+2\pi k
\]

или:

\[
x=\frac{3\pi}{4}+2\pi k
\]

**5. Отбираем корни.**

\[
\boxed{x=-\frac{7\pi}{4};-\frac{5\pi}{4}}
    \]
    `
  },

  {
    id: 24, // 2D54B0
    source: "Источник: Открытый банк ФИПИ. Номер: 2D54B0",
    type: 'Тригонометрическое',
    equation: String.raw`\cos 2x-3\sin(-x)-2=0`,
    interval: String.raw`[3\pi;\frac{9\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+2\pi k;\ x=\frac{\pi}{6}+2\pi k;\ x=\frac{5\pi}{6}+2\pi k;\quad на отрезке:\ x=\frac{25\pi}{6};\frac{9\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу нечётности синуса.**

\[
\sin(-x)=-\sin x
\]

Получаем:

\[
\cos 2x+3\sin x-2=0
\]

**2. Применяем формулу косинуса двойного угла.**

\[
1-2\sin^2x+3\sin x-2=0
\]

\[
2\sin^2x-3\sin x+1=0
\]

**3. Решаем квадратное уравнение.**

Обозначим \(t=\sin x\).

\[
2t^2-3t+1=0
\]

\[
(2t-1)(t-1)=0
\]

Следовательно:

\[
\sin x=\frac12
\quad\text{или}\quad
\sin x=1
\]

**4. Записываем общие решения.**

\[
\sin x=\frac12:
\]

\[
x=\frac{\pi}{6}+2\pi k
\quad\text{или}\quad
x=\frac{5\pi}{6}+2\pi k
\]

\[
\sin x=1:
\]

\[
x=\frac{\pi}{2}+2\pi k
\]

**5. Отбираем корни.**

\[
\boxed{x=\frac{25\pi}{6};\frac{9\pi}{2}}
    \]
    `
  },

  {
    id: 25, // 2247B7
    source: "Источник: Открытый банк ФИПИ. Номер: 2247B7",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin(x+\frac{\pi}{3})+\cos 2x=\sqrt3\cos x+1`,
    interval: String.raw`[-3\pi;-\frac{3\pi}{2}]`,
    reference: String.raw`x=\pi k;\ x=\frac{\pi}{6}+2\pi k;\ x=\frac{5\pi}{6}+2\pi k;\quad на отрезке:\ x=-3\pi;-2\pi;-\frac{11\pi}{6}.`,
    explanation: String.raw`**1. Раскрываем синус суммы.**

\[
2\sin(x+\frac{\pi}{3})
=\sin x+\sqrt3\cos x
\]

Подставляем:

\[
\sin x+\sqrt3\cos x+\cos2x
=\sqrt3\cos x+1
\]

Сокращаем одинаковые слагаемые:

\[
\sin x+\cos2x-1=0
\]

**2. Применяем формулу двойного угла.**

\[
\sin x+1-2\sin^2x-1=0
\]

\[
\sin x(1-2\sin x)=0
\]

**3. Решаем два уравнения.**

\[
\sin x=0
\Rightarrow x=\pi k
\]

\[
\sin x=\frac12
\]

\[
x=\frac{\pi}{6}+2\pi k
\quad\text{или}\quad
x=\frac{5\pi}{6}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-3\pi;-2\pi;-\frac{11\pi}{6}}
    \]
    `
  },

  {
    id: 26, // DCD2BC
    source: "Источник: Открытый банк ФИПИ. Номер: DCD2BC",
    type: 'Тригонометрическое',
    equation: String.raw`2\cos x-\sqrt3\sin^2x=2\cos^3x`,
    interval: String.raw`[-\frac{7\pi}{2};-2\pi]`,
    reference: String.raw`x=2\pi k;\ x=\pi+2\pi k;\ x=\pm\frac{\pi}{6}+2\pi k;\quad на отрезке:\ x=-3\pi;-\frac{13\pi}{6};-2\pi.`,
    explanation: String.raw`**1. Выполняем замену.**

Используем:

\[
\sin^2x=1-\cos^2x
\]

Подставляем:

\[
2\cos x-\sqrt3(1-\cos^2x)=2\cos^3x
\]

Переносим всё в одну сторону:

\[
2\cos^3x-\sqrt3\cos^2x-2\cos x+\sqrt3=0
\]

**2. Выполняем группировку.**

\[
2\cos x(\cos^2x-1)
-\sqrt3(\cos^2x-1)=0
\]

\[
(\cos^2x-1)(2\cos x-\sqrt3)=0
\]

**3. Решаем уравнения.**

Первый случай:

\[
\cos^2x=1
\]

\[
\cos x=\pm1
\]

Отсюда:

\[
x=\pi k
\]

Второй случай:

\[
2\cos x-\sqrt3=0
\]

\[
\cos x=\frac{\sqrt3}{2}
\]

\[
x=\pm\frac{\pi}{6}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-3\pi;-\frac{13\pi}{6};-2\pi}
    \]
    `
  },

  {
    id: 27, // 9B4DBD
    source: "Источник: Открытый банк ФИПИ. Номер: 9B4DBD",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin(x+\frac{\pi}{3})+2\sin(\pi+x)=0`,
    interval: String.raw`[5\pi;\frac{13\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{3}+\pi k;\quad на отрезке:\ x=\frac{16\pi}{3};\frac{19\pi}{3}.`,
    explanation: String.raw`**1. Раскрываем формулы приведения и сложения.**

\[
2\sin(x+\frac{\pi}{3})
=\sin x+\sqrt3\cos x
\]

\[
2\sin(\pi+x)=-2\sin x
\]

Подставляем:

\[
\sin x+\sqrt3\cos x-2\sin x=0
\]

**2. Упрощаем.**

\[
\sqrt3\cos x-\sin x=0
\]

\[
\tan x=\sqrt3
\]

**3. Записываем общее решение.**

\[
x=\frac{\pi}{3}+\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни.**

\[
5\pi\leq\frac{\pi}{3}+\pi k
\leq\frac{13\pi}{2}
\]

Подходят \(k=5\) и \(k=6\).

\[
\boxed{x=\frac{16\pi}{3};\frac{19\pi}{3}}
    \]
    `
  },

  {
    id: 28, // 6CEDB3
    source: "Источник: Открытый банк ФИПИ. Номер: 6CEDB3",
    type: 'Тригонометрическое',
    equation: String.raw`\sin x\cdot\cos 2x+\sqrt2\cos^2x+\sin x=0`,
    interval: String.raw`[\frac{3\pi}{2};3\pi]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=\frac{5\pi}{4}+2\pi k;\ x=\frac{7\pi}{4}+2\pi k;\quad на отрезке:\ x=\frac{3\pi}{2};\frac{7\pi}{4};\frac{5\pi}{2}.`,
    explanation: String.raw`**1. Группируем слагаемые.**

\[
\sin x(\cos2x+1)+\sqrt2\cos^2x=0
\]

Используем формулу:

\[
\cos2x+1=2\cos^2x
\]

Получаем:

\[
2\sin x\cos^2x+\sqrt2\cos^2x=0
\]

**2. Выносим общий множитель.**

\[
\cos^2x(2\sin x+\sqrt2)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\cos x=0
\]

\[
x=\frac{\pi}{2}+\pi k
\]

Второй случай:

\[
2\sin x+\sqrt2=0
\]

\[
\sin x=-\frac{\sqrt2}{2}
\]

\[
x=\frac{5\pi}{4}+2\pi k
\]

или:

\[
x=\frac{7\pi}{4}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{3\pi}{2};\frac{7\pi}{4};\frac{5\pi}{2}}
    \]
    `
  },

  {
    id: 29, // B8F61F
    source: "Источник: Открытый банк ФИПИ. Номер: B8F61F",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin(2x+\frac{\pi}{6})-\cos x=\sqrt3\sin2x-1`,
    interval: String.raw`[\frac{5\pi}{2};4\pi]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=\pm\frac{\pi}{3}+2\pi k;\quad на отрезке:\ x=\frac{5\pi}{2};\frac{7\pi}{2};\frac{11\pi}{3}.`,
    explanation: String.raw`**1. Раскрываем синус суммы.**

\[
2\sin(2x+\frac{\pi}{6})
=\sqrt3\sin2x+\cos2x
\]

Подставляем:

\[
\sqrt3\sin2x+\cos2x-\cos x
=\sqrt3\sin2x-1
\]

Сокращаем:

\[
\cos2x-\cos x+1=0
\]

**2. Применяем формулу двойного угла.**

\[
2\cos^2x-1-\cos x+1=0
\]

\[
2\cos^2x-\cos x=0
\]

\[
\cos x(2\cos x-1)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\cos x=0
\]

\[
x=\frac{\pi}{2}+\pi k
\]

Второй случай:

\[
\cos x=\frac12
\]

\[
x=\pm\frac{\pi}{3}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{5\pi}{2};
\frac{7\pi}{2};
\frac{11\pi}{3}}
    \]
    `
  },

  {
    id: 30, // 2CCC19
    source: "Источник: Открытый банк ФИПИ. Номер: 2CCC19",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin^2x+\sqrt2\sin(2\pi-x)+\sqrt3\sin2x=\sqrt6\cos x`,
    interval: String.raw`[-\pi;\frac{\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{4}+2\pi k;\ x=\frac{3\pi}{4}+2\pi k;\ x=-\frac{\pi}{3}+\pi k;\quad на отрезке:\ x=-\frac{\pi}{3};\frac{\pi}{4}.`,
    explanation: String.raw`**1. Применяем формулы приведения.**

\[
\sin(2\pi-x)=-\sin x
\]

\[
\sin2x=2\sin x\cos x
\]

Подставляем:

\[
2\sin^2x-\sqrt2\sin x+
2\sqrt3\sin x\cos x
=\sqrt6\cos x
\]

**2. Переносим всё в левую часть.**

\[
2\sin^2x-\sqrt2\sin x+
2\sqrt3\sin x\cos x-\sqrt6\cos x=0
\]

**3. Выполняем группировку.**

\[
\sqrt2\sin x(\sqrt2\sin x-1)
+\sqrt6\cos x(\sqrt2\sin x-1)=0
\]

Выносим общий множитель:

\[
(\sqrt2\sin x-1)
(\sqrt2\sin x+\sqrt6\cos x)=0
\]

**4. Решаем два уравнения.**

Первый случай:

\[
\sqrt2\sin x-1=0
\]

\[
\sin x=\frac{\sqrt2}{2}
\]

\[
x=\frac{\pi}{4}+2\pi k
\]

или:

\[
x=\frac{3\pi}{4}+2\pi k
\]

Второй случай:

\[
\sqrt2\sin x+\sqrt6\cos x=0
\]

Делим на \(\sqrt2\cos x\):

\[
\tan x=-\sqrt3
\]

\[
x=-\frac{\pi}{3}+\pi k
\]

**5. Отбираем корни.**

На заданном отрезке:

\[
\boxed{x=-\frac{\pi}{3};\frac{\pi}{4}}
    \]
    `
  },
  {
    id: 31, // 53A21E
    source: "Источник: Открытый банк ФИПИ. Номер: 53A21E",
    type: 'Смешанное',
    equation: String.raw`(\frac{1}{49})^{\sin(x+\pi)}=7^{2\sqrt3\sin(\frac{\pi}{2}-x)}`,
    interval: String.raw`[3\pi;\frac{9\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{3}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{10\pi}{3};\frac{13\pi}{3}.`,
    explanation: String.raw`**1. Приводим степени к одинаковому основанию.**

\[
(7^{-2})^{\sin(x+\pi)}
=7^{2\sqrt3\cos x}
\]

\[
7^{-2\sin(x+\pi)}=7^{2\sqrt3\cos x}
\]

Используем \(\sin(x+\pi)=-\sin x\):

\[
7^{2\sin x}=7^{2\sqrt3\cos x}
\]

**2. Приравниваем показатели.**

\[
\sin x=\sqrt3\cos x
\]

\[
\tan x=\sqrt3
\]

**3. Записываем общее решение.**

\[
x=\frac{\pi}{3}+\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{10\pi}{3};\frac{13\pi}{3}}
    \]
    `
  },

  {
    id: 32, // 9BA813
    source: "Источник: Открытый банк ФИПИ. Номер: 9BA813",
    type: 'Тригонометрическое',
    equation: String.raw`\sin x+2\sin(2x+\frac{\pi}{6})=\sqrt3\sin2x+1`,
    interval: String.raw`[-\frac{7\pi}{2};-2\pi]`,
    reference: String.raw`x=\pi k;\ x=\frac{\pi}{6}+2\pi k;\ x=\frac{5\pi}{6}+2\pi k;\quad на отрезке:\ x=-3\pi;-2\pi;-\frac{19\pi}{6}.`,
    explanation: String.raw`**1. Раскрываем синус суммы.**

\[
2\sin(2x+\frac{\pi}{6})
=\sqrt3\sin2x+\cos2x
\]

Подставляем:

\[
\sin x+\sqrt3\sin2x+\cos2x
=\sqrt3\sin2x+1
\]

Сокращаем:

\[
\sin x+\cos2x=1
\]

**2. Применяем формулу двойного угла.**

\[
\sin x+1-2\sin^2x=1
\]

\[
\sin x(1-2\sin x)=0
\]

**3. Решаем два уравнения.**

\[
\sin x=0\Rightarrow x=\pi k
\]

\[
\sin x=\frac12
\]

\[
x=\frac{\pi}{6}+2\pi k
\quad\text{или}\quad
x=\frac{5\pi}{6}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-3\pi;-2\pi;-\frac{19\pi}{6}}
    \]
    `
  },

  {
    id: 33, // E6F116
    source: "Источник: Открытый банк ФИПИ. Номер: E6F116",
    type: 'Тригонометрическое',
    equation: String.raw`2\cos^3x-\cos^2x+2\cos x-1=0`,
    interval: String.raw`[2\pi;\frac{7\pi}{2}]`,
    reference: String.raw`x=\pm\frac{\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{7\pi}{3}.`,
    explanation: String.raw`**1. Выполняем группировку.**

\[
2\cos^3x-\cos^2x+2\cos x-1=0
\]

\[
2\cos x(\cos^2x+1)-(\cos^2x+1)=0
\]

**2. Выносим общий множитель.**

\[
(\cos^2x+1)(2\cos x-1)=0
\]

Поскольку:

\[
\cos^2x+1>0
\]

остаётся:

\[
2\cos x-1=0
\]

\[
\cos x=\frac12
\]

**3. Записываем общее решение.**

\[
x=\pm\frac{\pi}{3}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{7\pi}{3}}
    \]
    `
  },

  {
    id: 34, // 685C13
    source: "Источник: Открытый банк ФИПИ. Номер: 685C13",
    type: 'Тригонометрическое',
    equation: String.raw`\cos 2x-\sqrt2\sin(x+\pi)-1=0`,
    interval: String.raw`[-\frac{7\pi}{2};-2\pi]`,
    reference: String.raw`x=\pi k;\ x=\frac{\pi}{4}+2\pi k;\ x=\frac{3\pi}{4}+2\pi k;\quad на отрезке:\ x=-3\pi;-2\pi;-\frac{13\pi}{4}.`,
    explanation: String.raw`**1. Применяем формулы приведения.**

\[
\sin(x+\pi)=-\sin x
\]

Получаем:

\[
\cos2x+\sqrt2\sin x-1=0
\]

**2. Применяем формулу косинуса двойного угла.**

\[
1-2\sin^2x+\sqrt2\sin x-1=0
\]

\[
\sin x(\sqrt2-2\sin x)=0
\]

**3. Решаем два уравнения.**

\[
\sin x=0
\Rightarrow x=\pi k
\]

\[
\sin x=\frac{\sqrt2}{2}
\]

\[
x=\frac{\pi}{4}+2\pi k
\]

или:

\[
x=\frac{3\pi}{4}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-3\pi;-2\pi;-\frac{13\pi}{4}}
    \]
    `
  },

  {
    id: 35, // 350814
    source: "Источник: Открытый банк ФИПИ. Номер: 350814",
    type: 'Тригонометрическое',
    equation: String.raw`4\cos(x+\frac{\pi}{4})+2\sqrt2\cos(\pi-x)=2`,
    interval: String.raw`[\frac{17\pi}{2};10\pi]`,
    reference: String.raw`x=\frac{5\pi}{4}+2\pi k;\ x=\frac{7\pi}{4}+2\pi k;\quad на отрезке:\ x=\frac{37\pi}{4};\frac{39\pi}{4}.`,
    explanation: String.raw`**1. Раскрываем формулы приведения и сложения.**

\[
4\cos(x+\frac{\pi}{4})
=2\sqrt2(\cos x-\sin x)
\]

\[
\cos(\pi-x)=-\cos x
\]

Подставляем:

\[
2\sqrt2(\cos x-\sin x)
-2\sqrt2\cos x=2
\]

**2. Упрощаем.**

\[
-2\sqrt2\sin x=2
\]

\[
\sin x=-\frac{\sqrt2}{2}
\]

**3. Записываем общее решение.**

\[
x=\frac{5\pi}{4}+2\pi k
\]

или:

\[
x=\frac{7\pi}{4}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{37\pi}{4};\frac{39\pi}{4}}
    \]
    `
  },

  {
    id: 36, // 34BB16
    source: "Источник: Открытый банк ФИПИ. Номер: 34BB16",
    type: 'Тригонометрическое',
    equation: String.raw`2+2\cos(\pi-2x)+\sqrt8\sin x=\sqrt6+\sqrt{12}\sin x`,
    interval: String.raw`[3\pi;\frac{9\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{3}+2\pi k;\ x=\frac{2\pi}{3}+2\pi k;\ x=\frac{5\pi}{4}+2\pi k;\ x=\frac{7\pi}{4}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{13\pi}{4};\frac{15\pi}{4};\frac{13\pi}{3}.`,
    explanation: String.raw`**1. Формула приведения и двойного угла.**

\[
\cos(\pi-2x)=-\cos 2x
\]

\[
2-2\cos 2x=4\sin^2 x
\]

**2. Группируем.**

\[
4\sin^2 x+2\sqrt2\sin x-2\sqrt3\sin x-\sqrt6=0
\]

\[
(2\sin x+\sqrt2)(2\sin x-\sqrt3)=0
\]

**3. Решаем.**

\[
\sin x=\frac{\sqrt3}{2}\quad\text{или}\quad\sin x=-\frac{\sqrt2}{2}
\]

\[
x=\frac{\pi}{3}+2\pi k,\ \frac{2\pi}{3}+2\pi k,\ \frac{5\pi}{4}+2\pi k,\ \frac{7\pi}{4}+2\pi k
\]

**4. Отбираем корни на отрезке** \([3\pi;\frac{9\pi}{2}]\).

\[
\boxed{x=\frac{13\pi}{4};\frac{15\pi}{4};\frac{13\pi}{3}}
\]`
  },

  {
    id: 37, // 889715
    source: "Источник: Открытый банк ФИПИ. Номер: 889715",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin(x+\frac{\pi}{6})-2\sqrt3\sin(\pi-x)=0`,
    interval: String.raw`[7\pi;\frac{17\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{6}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{43\pi}{6};\frac{49\pi}{6}.`,
    explanation: String.raw`**1. Раскрываем синус суммы.**

\[
2\sin(x+\frac{\pi}{6})
=\sqrt3\sin x+\cos x
\]

Используем:

\[
\sin(\pi-x)=\sin x
\]

Получаем:

\[
\sqrt3\sin x+\cos x-2\sqrt3\sin x=0
\]

**2. Упрощаем.**

\[
\cos x-\sqrt3\sin x=0
\]

\[
\tan x=\frac1{\sqrt3}
\]

**3. Записываем общее решение.**

\[
x=\frac{\pi}{6}+\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{43\pi}{6};\frac{49\pi}{6}}
    \]
    `
  },

  {
    id: 38, // 0BD320
    source: "Источник: Открытый банк ФИПИ. Номер: 0BD320",
    type: 'Показательное',
    equation: String.raw`27^x-28\cdot3^{x+1}+3^{5-x}=0`,
    interval: String.raw`[\sqrt3;\log_2 5]`,
    reference: String.raw`x=\frac12\ или\ x=2;\quad на отрезке:\ x=2.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

\[
t=3^x,\quad t>0
\]

Тогда:

\[
27^x=t^3
\]

\[
28\cdot3^{x+1}=84t
\]

\[
3^{5-x}=\frac{243}{t}
\]

Получаем:

\[
t^3-84t+\frac{243}{t}=0
\]

**2. Приводим к биквадратному уравнению.**

Умножаем на \(t\):

\[
t^4-84t^2+243=0
\]

Пусть \(y=t^2\).

\[
y^2-84y+243=0
\]

\[
(y-81)(y-3)=0
\]

Следовательно:

\[
t=9\quad\text{или}\quad t=\sqrt3
\]

**3. Возвращаемся к \(x\).**

\[
3^x=9\Rightarrow x=2
\]

\[
3^x=\sqrt3\Rightarrow x=\frac12
\]

**4. Отбираем корни.**

\[
\sqrt3<2<\log_2 5
\]

Корень \(x=\frac12\) не принадлежит отрезку.

\[
\boxed{x=2}
    \]
    `
  },

  {
    id: 39, // 015B20
    source: "Источник: Открытый банк ФИПИ. Номер: 015B20",
    type: 'Тригонометрическое',
    equation: String.raw`2\cos^3x+\sqrt2\sin^2x=2\cos x`,
    interval: String.raw`[\frac{5\pi}{2};4\pi]`,
    reference: String.raw`x=\pi k;\ x=\pm\frac{\pi}{4}+2\pi k;\quad на отрезке:\ x=3\pi;\frac{15\pi}{4};4\pi.`,
    explanation: String.raw`**1. Применяем основное тригонометрическое тождество.**

\[
\sin^2x=1-\cos^2x
\]

Подставляем:

\[
2\cos^3x+\sqrt2(1-\cos^2x)-2\cos x=0
\]

**2. Выполняем группировку.**

\[
2\cos x(\cos^2x-1)
-\sqrt2(\cos^2x-1)=0
\]

\[
(\cos^2x-1)(2\cos x-\sqrt2)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\cos^2x=1
\]

\[
x=\pi k
\]

Второй случай:

\[
\cos x=\frac{\sqrt2}{2}
\]

\[
x=\pm\frac{\pi}{4}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=3\pi;\frac{15\pi}{4};4\pi}
    \]
    `
  },

  {
    id: 40, // 1D3525
    source: "Источник: Открытый банк ФИПИ. Номер: 1D3525",
    type: 'Тригонометрическое',
    equation: String.raw`\sin2x+2\sin(-x)+\cos(-x)-1=0`,
    interval: String.raw`[2\pi;\frac{7\pi}{2}]`,
    reference: String.raw`x=2\pi k;\ x=\frac{7\pi}{6}+2\pi k;\ x=\frac{11\pi}{6}+2\pi k;\quad на отрезке:\ x=2\pi;\frac{19\pi}{6}.`,
    explanation: String.raw`**1. Применяем формулы чётности и нечётности.**

\[
\sin(-x)=-\sin x
\]

\[
\cos(-x)=\cos x
\]

Получаем:

\[
\sin2x-2\sin x+\cos x-1=0
\]

**2. Применяем формулу двойного угла.**

\[
2\sin x\cos x-2\sin x+\cos x-1=0
\]

**3. Выполняем группировку.**

\[
2\sin x(\cos x-1)+(\cos x-1)=0
\]

\[
(\cos x-1)(2\sin x+1)=0
\]

**4. Решаем два уравнения.**

Первый случай:

\[
\cos x=1
\]

\[
x=2\pi k
\]

Второй случай:

\[
\sin x=-\frac12
\]

\[
x=\frac{7\pi}{6}+2\pi k
\]

или:

\[
x=\frac{11\pi}{6}+2\pi k
\]

**5. Отбираем корни.**

\[
\boxed{x=2\pi;\frac{19\pi}{6}}
    \]
    `
  },
  {
    id: 41, // E4EA28
    source: "Источник: Открытый банк ФИПИ. Номер: E4EA28",
    type: 'Тригонометрическое',
    equation: String.raw`\sqrt3\tan^2x-4\tan x+\sqrt3=0`,
    interval: String.raw`[\pi;\frac{5\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{6}+\pi k или x=\frac{\pi}{3}+\pi k. На отрезке: x=\frac{7\pi}{6};\frac{4\pi}{3};\frac{13\pi}{6};\frac{7\pi}{3}.`,
    explanation: String.raw`**1. Выполняем замену.**

\[
t=\tan x
\]

Получаем квадратное уравнение:

\[
\sqrt3t^2-4t+\sqrt3=0
\]

**2. Находим корни.**

\[
D=16-12=4
\]

\[
t_{1,2}=\frac{4\pm2}{2\sqrt3}
\]

\[
t_1=\sqrt3,\qquad t_2=\frac1{\sqrt3}
\]

**3. Решаем тригонометрические уравнения.**

\[
\tan x=\sqrt3
\]

\[
x=\frac{\pi}{3}+\pi k
\]

\[
\tan x=\frac1{\sqrt3}
\]

\[
x=\frac{\pi}{6}+\pi k
\]

**4. Отбираем корни.**

\[
\boxed{
x=\frac{7\pi}{6};
\frac{4\pi}{3};
\frac{13\pi}{6};
\frac{7\pi}{3}
}
    \]
    `
  },

  {
    id: 42, // 89582D
    source: "Источник: Открытый банк ФИПИ. Номер: 89582D",
    type: 'Тригонометрическое',
    equation: String.raw`4\cos(x-\frac{\pi}{4})+2\sqrt2\sin(\frac{3\pi}{2}-x)=\sqrt6`,
    interval: String.raw`[4\pi;\frac{11\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{3}+2\pi k или x=\frac{2\pi}{3}+2\pi k. На отрезке: x=\frac{13\pi}{3};\frac{14\pi}{3}.`,
    explanation: String.raw`**1. Раскрываем формулы приведения и сложения.**

\[
4\cos(x-\frac{\pi}{4})
=2\sqrt2(\cos x+\sin x)
\]

\[
\sin(\frac{3\pi}{2}-x)=-\cos x
\]

Подставляем:

\[
2\sqrt2(\cos x+\sin x)-2\sqrt2\cos x
=\sqrt6
\]

**2. Упрощаем.**

\[
2\sqrt2\sin x=\sqrt6
\]

\[
\sin x=\frac{\sqrt3}{2}
\]

**3. Записываем общее решение.**

\[
x=\frac{\pi}{3}+2\pi k
\]

или:

\[
x=\frac{2\pi}{3}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{13\pi}{3};\frac{14\pi}{3}}
    \]
    `
  },

  {
    id: 43, // F438D2
    source: "Источник: Открытый банк ФИПИ. Номер: F438D2",
    type: 'Смешанное',
    equation: String.raw`16^{\cos x}+16^{\cos(\pi-x)}=\frac{17}{4}`,
    interval: String.raw`[\pi;\frac{5\pi}{2}]`,
    reference: String.raw`x=\frac{4\pi}{3};\frac{5\pi}{3};\frac{7\pi}{3}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(\pi-x)=-\cos x
\]

Получаем:

\[
16^{\cos x}+16^{-\cos x}=\frac{17}{4}
\]

**2. Выполняем замену.**

\[
t=16^{\cos x},\quad t>0
\]

Тогда:

\[
t+\frac1t=\frac{17}{4}
\]

Умножаем на \(4t\):

\[
4t^2-17t+4=0
\]

**3. Решаем квадратное уравнение.**

\[
D=289-64=225
\]

\[
t_1=4,\qquad t_2=\frac14
\]

Возвращаемся к исходной переменной:

\[
16^{\cos x}=4
\Rightarrow \cos x=\frac12
\]

\[
16^{\cos x}=\frac14
\Rightarrow \cos x=-\frac12
\]

**4. Решаем тригонометрические уравнения.**

\[
\cos x=\frac12
\]

\[
x=\pm\frac{\pi}{3}+2\pi k
\]

\[
\cos x=-\frac12
\]

\[
x=\pm\frac{2\pi}{3}+2\pi k
\]

**5. Отбираем корни.**

\[
\boxed{x=\frac{4\pi}{3};\frac{5\pi}{3};\frac{7\pi}{3}}
    \]
    `
  },

  {
    id: 44, // 24AAD1
    source: "Источник: Открытый банк ФИПИ. Номер: 24AAD1",
    type: 'Тригонометрическое',
    equation: String.raw`\cos 2x+\sqrt2\cos(x+\pi)+1=0`,
    interval: String.raw`[-4\pi;-\frac{5\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k или x=\pm\frac{\pi}{4}+2\pi k. На отрезке: x=-\frac{15\pi}{4};-\frac{7\pi}{2};-\frac{5\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(x+\pi)=-\cos x
\]

Получаем:

\[
\cos2x-\sqrt2\cos x+1=0
\]

**2. Применяем формулу двойного угла.**

\[
2\cos^2x-1-\sqrt2\cos x+1=0
\]

\[
2\cos^2x-\sqrt2\cos x=0
\]

**3. Выносим общий множитель.**

\[
\cos x(2\cos x-\sqrt2)=0
\]

**4. Решаем два уравнения.**

\[
\cos x=0
\]

\[
x=\frac{\pi}{2}+\pi k
\]

Второй случай:

\[
\cos x=\frac{\sqrt2}{2}
\]

\[
x=\pm\frac{\pi}{4}+2\pi k
\]

**5. Отбираем корни.**

\[
\boxed{x=-\frac{15\pi}{4};-\frac{7\pi}{2};-\frac{5\pi}{2}}
    \]
    `
  },

  {
    id: 45, // 858BD4
    source: "Источник: Открытый банк ФИПИ. Номер: 858BD4",
    type: 'Тригонометрическое',
    equation: String.raw`\cos x\cdot\cos 2x=\sqrt2\sin^2x+\cos x`,
    interval: String.raw`[-\frac{5\pi}{2};-\pi]`,
    reference: String.raw`x=\pi k или x=\frac{3\pi}{4}+2\pi k или x=\frac{5\pi}{4}+2\pi k. На отрезке: x=-2\pi;-\frac{5\pi}{4};-\pi.`,
    explanation: String.raw`**1. Применяем формулу двойного угла.**

\[
\cos2x=2\cos^2x-1
\]

\[
\cos x(2\cos^2x-1)
=\sqrt2(1-\cos^2x)+\cos x
\]

**2. Переносим всё в левую часть.**

\[
2\cos^3x+\sqrt2\cos^2x
-2\cos x-\sqrt2=0
\]

**3. Выполняем группировку.**

\[
2\cos x(\cos^2x-1)
+\sqrt2(\cos^2x-1)=0
\]

\[
(\cos^2x-1)(2\cos x+\sqrt2)=0
\]

**4. Решаем уравнения.**

Первый случай:

\[
\cos^2x=1
\]

\[
x=\pi k
\]

Второй случай:

\[
\cos x=-\frac{\sqrt2}{2}
\]

\[
x=\frac{3\pi}{4}+2\pi k
\]

или:

\[
x=\frac{5\pi}{4}+2\pi k
\]

**5. Отбираем корни.**

\[
\boxed{x=-2\pi;-\frac{5\pi}{4};-\pi}
    \]
    `
  },

  {
    id: 46, // 8EB2DA
    source: "Источник: Открытый банк ФИПИ. Номер: 8EB2DA",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin^2(\frac{3\pi}{2}+x)+\cos(\pi-x)=0`,
    interval: String.raw`[-2\pi;-\frac{\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k или x=\pm\frac{\pi}{3}+2\pi k. На отрезке: x=-\frac{5\pi}{3};-\frac{3\pi}{2};-\frac{\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулы приведения.**

\[
\sin(\frac{3\pi}{2}+x)=-\cos x
\]

\[
\cos(\pi-x)=-\cos x
\]

Получаем:

\[
2\cos^2x-\cos x=0
\]

**2. Выносим общий множитель.**

\[
\cos x(2\cos x-1)=0
\]

**3. Решаем два уравнения.**

\[
\cos x=0
\]

\[
x=\frac{\pi}{2}+\pi k
\]

Второй случай:

\[
\cos x=\frac12
\]

\[
x=\pm\frac{\pi}{3}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-\frac{5\pi}{3};-\frac{3\pi}{2};-\frac{\pi}{2}}
    \]
    `
  },

  {
    id: 47, // 0AD550
    source: "Источник: Открытый банк ФИПИ. Номер: 0AD550",
    type: 'Тригонометрическое',
    equation: String.raw`\cos 2x-\sqrt2\cos(\frac{3\pi}{2}+x)-1=0`,
    interval: String.raw`[\frac{3\pi}{2};3\pi]`,
    reference: String.raw`x=\pi k или x=\frac{5\pi}{4}+2\pi k или x=\frac{7\pi}{4}+2\pi k. На отрезке: x=\frac{7\pi}{4};2\pi;3\pi.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(\frac{3\pi}{2}+x)=\sin x
\]

Получаем:

\[
\cos2x-\sqrt2\sin x-1=0
\]

**2. Применяем формулу двойного угла.**

\[
1-2\sin^2x-\sqrt2\sin x-1=0
\]

\[
-2\sin^2x-\sqrt2\sin x=0
\]

**3. Выносим общий множитель.**

\[
-\sin x(2\sin x+\sqrt2)=0
\]

**4. Решаем два уравнения.**

\[
\sin x=0
\]

\[
x=\pi k
\]

Второй случай:

\[
\sin x=-\frac{\sqrt2}{2}
\]

\[
x=\frac{5\pi}{4}+2\pi k
\]

или:

\[
x=\frac{7\pi}{4}+2\pi k
\]

**5. Отбираем корни.**

\[
\boxed{x=\frac{7\pi}{4};2\pi;3\pi}
    \]
    `
  },

  {
    id: 48, // 74C1A9
    source: "Источник: Открытый банк ФИПИ. Номер: 74C1A9",
    type: 'Тригонометрическое',
    equation: String.raw`2\cos^3x+\sqrt3\cos^2x+2\cos x+\sqrt3=0`,
    interval: String.raw`[-2\pi;-\frac{\pi}{2}]`,
    reference: String.raw`x=\frac{5\pi}{6}+2\pi k или x=\frac{7\pi}{6}+2\pi k. На отрезке: x=-\frac{7\pi}{6};-\frac{5\pi}{6}.`,
    explanation: String.raw`**1. Выполняем группировку.**

\[
2\cos x(\cos^2x+1)
+\sqrt3(\cos^2x+1)=0
\]

**2. Выносим общий множитель.**

\[
(\cos^2x+1)(2\cos x+\sqrt3)=0
\]

Поскольку:

\[
\cos^2x+1>0
\]

остаётся:

\[
2\cos x+\sqrt3=0
\]

**3. Решаем тригонометрическое уравнение.**

\[
\cos x=-\frac{\sqrt3}{2}
\]

\[
x=\frac{5\pi}{6}+2\pi k
\]

или:

\[
x=\frac{7\pi}{6}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-\frac{7\pi}{6};-\frac{5\pi}{6}}
    \]
    `
  },

  {
    id: 49, // 9D14AA
    source: "Источник: Открытый банк ФИПИ. Номер: 9D14AA",
    type: 'Тригонометрическое',
    equation: String.raw`\sin 2x-\sin(-x)+2\cos(-x)+1=0`,
    interval: String.raw`[\frac{3\pi}{2};3\pi]`,
    reference: String.raw`x=\frac{3\pi}{2}+2\pi k или x=\frac{2\pi}{3}+2\pi k или x=\frac{4\pi}{3}+2\pi k. На отрезке: x=\frac{3\pi}{2};\frac{8\pi}{3}.`,
    explanation: String.raw`**1. Применяем формулы чётности.**

\[
\sin(-x)=-\sin x
\]

\[
\cos(-x)=\cos x
\]

Получаем:

\[
\sin2x+\sin x+2\cos x+1=0
\]

**2. Раскрываем синус двойного угла.**

\[
2\sin x\cos x+\sin x+2\cos x+1=0
\]

**3. Выполняем группировку.**

\[
\sin x(2\cos x+1)+(2\cos x+1)=0
\]

\[
(2\cos x+1)(\sin x+1)=0
\]

**4. Решаем два уравнения.**

Первый случай:

\[
\cos x=-\frac12
\]

\[
x=\frac{2\pi}{3}+2\pi k
\]

или:

\[
x=\frac{4\pi}{3}+2\pi k
\]

Второй случай:

\[
\sin x=-1
\]

\[
x=\frac{3\pi}{2}+2\pi k
\]

**5. Отбираем корни.**

\[
\boxed{x=\frac{3\pi}{2};\frac{8\pi}{3}}
    \]
    `
  },

  {
    id: 50, // 30EEA9
    source: "Источник: Открытый банк ФИПИ. Номер: 30EEA9",
    type: 'Тригонометрическое',
    equation: String.raw`2\sqrt3\sin^2(x+\frac{3\pi}{2})+\sin2x=0`,
    interval: String.raw`[-4\pi;-\frac{5\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k или x=-\frac{\pi}{3}+\pi k. На отрезке: x=-\frac{7\pi}{2};-\frac{10\pi}{3};-\frac{5\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулы приведения.**

\[
\sin(x+\frac{3\pi}{2})=-\cos x
\]

Следовательно:

\[
2\sqrt3\cos^2x+\sin2x=0
\]

**2. Раскрываем синус двойного угла.**

\[
2\sqrt3\cos^2x+2\sin x\cos x=0
\]

**3. Выносим общий множитель.**

\[
2\cos x(\sqrt3\cos x+\sin x)=0
\]

**4. Решаем два уравнения.**

Первый случай:

\[
\cos x=0
\]

\[
x=\frac{\pi}{2}+\pi k
\]

Второй случай:

\[
\sqrt3\cos x+\sin x=0
\]

\[
\tan x=-\sqrt3
\]

\[
x=-\frac{\pi}{3}+\pi k
\]

**5. Отбираем корни.**

\[
\boxed{x=-\frac{7\pi}{2};
-\frac{10\pi}{3};
-\frac{5\pi}{2}}
    \]
    `
  },
  {
    id: 51, // 0000C3
    source: "Источник: Открытый банк ФИПИ. Номер: 0000C3",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin x\cos^2x+\sqrt3=\sqrt3\sin^2x`,
    interval: String.raw`[\frac{7\pi}{2};5\pi]`,
    reference: String.raw`x=\frac{7\pi}{2};\frac{11\pi}{3};\frac{9\pi}{2}.`,
    explanation: String.raw`**1. Используем основное тригонометрическое тождество.**

\[
\cos^2x=1-\sin^2x
\]

Подставляем:

\[
2\sin x(1-\sin^2x)+\sqrt3
=\sqrt3\sin^2x
\]

Переносим всё влево и группируем:

\[
2\sin x(1-\sin^2x)+\sqrt3(1-\sin^2x)=0
\]

\[
(1-\sin^2x)(2\sin x+\sqrt3)=0
\]

**2. Решаем два уравнения.**

\[
1-\sin^2x=0
\]

\[
\sin x=\pm1
\]

Отсюда:

\[
x=\frac{\pi}{2}+\pi k
\]

Второй случай:

\[
2\sin x+\sqrt3=0
\]

\[
\sin x=-\frac{\sqrt3}{2}
\]

\[
x=\frac{4\pi}{3}+2\pi k
\quad\text{или}\quad
x=\frac{5\pi}{3}+2\pi k
\]

**3. Отбираем корни.**

\[
\boxed{x=\frac{7\pi}{2};\frac{11\pi}{3};\frac{9\pi}{2}}
    \]
    `
  },

  {
    id: 52, // 9FB1CA
    source: "Источник: Открытый банк ФИПИ. Номер: 9FB1CA",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin^2x\cos x+\sqrt2\cos^2x=\sqrt2`,
    interval: String.raw`[-\frac{7\pi}{2};-2\pi]`,
    reference: String.raw`x=-3\pi;-\frac{9\pi}{4};-2\pi.`,
    explanation: String.raw`**1. Переносим слагаемые.**

\[
2\sin^2x\cos x
=\sqrt2(1-\cos^2x)
\]

Используем тождество:

\[
1-\cos^2x=\sin^2x
\]

Получаем:

\[
2\sin^2x\cos x=\sqrt2\sin^2x
\]

**2. Выносим общий множитель.**

\[
\sin^2x(2\cos x-\sqrt2)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\sin x=0
\]

\[
x=\pi k
\]

Второй случай:

\[
\cos x=\frac{\sqrt2}{2}
\]

\[
x=\pm\frac{\pi}{4}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-3\pi;-\frac{9\pi}{4};-2\pi}
    \]
    `
  },

  {
    id: 53, // E0B0CA
    source: "Источник: Открытый банк ФИПИ. Номер: E0B0CA",
    type: 'Тригонометрическое',
    equation: String.raw`2\cos^2x+3\sin(x+\pi)-3=0`,
    interval: String.raw`[2\pi;\frac{7\pi}{2}]`,
    reference: String.raw`x=\frac{19\pi}{6};\frac{7\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(x+\pi)=-\sin x
\]

Получаем:

\[
2\cos^2x-3\sin x-3=0
\]

**2. Выражаем косинус через синус.**

\[
2(1-\sin^2x)-3\sin x-3=0
\]

\[
2\sin^2x+3\sin x+1=0
\]

**3. Решаем квадратное уравнение.**

\[
(2\sin x+1)(\sin x+1)=0
\]

Отсюда:

\[
\sin x=-\frac12
\]

или:

\[
\sin x=-1
\]

Общие решения:

\[
x=\frac{7\pi}{6}+2\pi k
\quad\text{или}\quad
x=\frac{11\pi}{6}+2\pi k
\]

\[
x=\frac{3\pi}{2}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{19\pi}{6};\frac{7\pi}{2}}
    \]
    `
  },

  {
    id: 54, // 34CAC3
    source: "Источник: Открытый банк ФИПИ. Номер: 34CAC3",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin^2x+\cos(-x)-1=0`,
    interval: String.raw`[-\frac{9\pi}{2};-3\pi]`,
    reference: String.raw`x=-4\pi;-\frac{10\pi}{3}.`,
    explanation: String.raw`**1. Используем чётность косинуса.**

\[
\cos(-x)=\cos x
\]

Получаем:

\[
2\sin^2x+\cos x-1=0
\]

**2. Выражаем синус через косинус.**

\[
2(1-\cos^2x)+\cos x-1=0
\]

\[
2\cos^2x-\cos x-1=0
\]

**3. Решаем квадратное уравнение.**

\[
(2\cos x+1)(\cos x-1)=0
\]

Отсюда:

\[
\cos x=-\frac12
\]

или:

\[
\cos x=1
\]

Общие решения:

\[
x=\pm\frac{2\pi}{3}+2\pi k
\]

\[
x=2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-4\pi;-\frac{10\pi}{3}}
    \]
    `
  },

  {
    id: 55, // 46249A
    source: "Источник: Открытый банк ФИПИ. Номер: 46249A",
    type: 'Тригонометрическое',
    equation: String.raw`2\cos^2x+3\sin(-x)-3=0`,
    interval: String.raw`[2\pi;\frac{7\pi}{2}]`,
    reference: String.raw`x=\frac{19\pi}{6};\frac{7\pi}{2}.`,
    explanation: String.raw`**1. Используем нечётность синуса.**

\[
\sin(-x)=-\sin x
\]

Получаем:

\[
2\cos^2x-3\sin x-3=0
\]

**2. Выражаем косинус через синус.**

\[
2(1-\sin^2x)-3\sin x-3=0
\]

\[
2\sin^2x+3\sin x+1=0
\]

**3. Раскладываем на множители.**

\[
(2\sin x+1)(\sin x+1)=0
\]

Следовательно:

\[
\sin x=-\frac12
\quad\text{или}\quad
\sin x=-1
\]

Общие решения:

\[
x=\frac{7\pi}{6}+2\pi k
\]

\[
x=\frac{11\pi}{6}+2\pi k
\]

\[
x=\frac{3\pi}{2}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{19\pi}{6};\frac{7\pi}{2}}
    \]
    `
  },

  {
    id: 56, // A67297
    source: "Источник: Открытый банк ФИПИ. Номер: A67297",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin x+2\sqrt3\sin(-x)-4\cos^2x=\sqrt3-4`,
    interval: String.raw`[2\pi;\frac{7\pi}{2}]`,
    reference: String.raw`x=\frac{7\pi}{3};\frac{8\pi}{3};\frac{19\pi}{6}.`,
    explanation: String.raw`**1. Применяем формулу нечётности синуса.**

\[
\sin(-x)=-\sin x
\]

Получаем:

\[
2\sin x-2\sqrt3\sin x-4\cos^2x
=\sqrt3-4
\]

**2. Выражаем косинус через синус.**

\[
2(1-\sqrt3)\sin x-4(1-\sin^2x)
=\sqrt3-4
\]

Упрощаем:

\[
4\sin^2x+2(1-\sqrt3)\sin x-\sqrt3=0
\]

**3. Решаем квадратное уравнение.**

\[
(\,2\sin x-\sqrt3\,)(\,2\sin x+1\,)=0
\]

Следовательно:

\[
\sin x=\frac{\sqrt3}{2}
\]

или:

\[
\sin x=-\frac12
\]

Общие решения:

\[
x=\frac{\pi}{3}+2\pi k
\]

\[
x=\frac{2\pi}{3}+2\pi k
\]

\[
x=\frac{7\pi}{6}+2\pi k
\]

\[
x=\frac{11\pi}{6}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{7\pi}{3};\frac{8\pi}{3};\frac{19\pi}{6}}
    \]
    `
  },

  {
    id: 57, // F98B9E
    source: "Источник: Открытый банк ФИПИ. Номер: F98B9E",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin(x-\frac{\pi}{6})-2\sqrt3\cos(\frac{\pi}{2}-x)=0`,
    interval: String.raw`[-6\pi;-\frac{9\pi}{2}]`,
    reference: String.raw`x=-\frac{31\pi}{6}.`,
    explanation: String.raw`**1. Применяем формулы приведения.**

\[
\cos(\frac{\pi}{2}-x)=\sin x
\]

Раскрываем синус разности:

\[
2(\sin x\cos\frac{\pi}{6}
-\cos x\sin\frac{\pi}{6})
-2\sqrt3\sin x=0
\]

**2. Подставляем значения синуса и косинуса.**

\[
\sqrt3\sin x-\cos x-2\sqrt3\sin x=0
\]

\[
\sqrt3\sin x+\cos x=0
\]

**3. Переходим к тангенсу.**

\[
\tan x=-\frac1{\sqrt3}
\]

Общее решение:

\[
x=-\frac{\pi}{6}+\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-\frac{31\pi}{6}}
    \]
    `
  },

  {
    id: 58, // 0C47ED
    source: "Источник: Открытый банк ФИПИ. Номер: 0C47ED",
    type: 'Смешанное',
    equation: String.raw`9\cdot81^{\cos^2x}-28\cdot9^{\cos^2x}+3=0`,
    interval: String.raw`[\frac{5\pi}{2};4\pi]`,
    reference: String.raw`x=\frac{11\pi}{4};\frac{13\pi}{4};\frac{15\pi}{4}.`,
    explanation: String.raw`**1. Выполняем замену.**

\[
t=9^{\cos^2x}
\]

Учитываем:

\[
81^{\cos^2x}=t^2
\]

Получаем:

\[
9t^2-28t+3=0
\]

**2. Решаем квадратное уравнение.**

\[
D=28^2-4\cdot9\cdot3=676
\]

\[
t_{1,2}=\frac{28\pm26}{18}
\]

\[
t_1=3,\qquad t_2=\frac19
\]

**3. Возвращаемся к исходной переменной.**

Первый случай:

\[
9^{\cos^2x}=3
\]

\[
\cos^2x=\frac12
\]

Второй случай:

\[
9^{\cos^2x}=\frac19
\]

Он невозможен, поскольку:

\[
0\leq\cos^2x\leq1
\]

Следовательно:

\[
\cos x=\pm\frac{\sqrt2}{2}
\]

**4. Записываем общее решение.**

\[
x=\frac{\pi}{4}+\frac{\pi k}{2}
\]

**5. Отбираем корни.**

\[
\boxed{x=\frac{11\pi}{4};\frac{13\pi}{4};\frac{15\pi}{4}}
    \]
    `
  },

  {
    id: 59, // 72Beec
    source: "Источник: Открытый банк ФИПИ. Номер: 72Beec",
    type: 'Тригонометрическое',
    equation: String.raw`2-2\cos(\pi-2x)+\sqrt8\cos x=\sqrt6+\sqrt{12}\cos x`,
    interval: String.raw`[3\pi;\frac{9\pi}{2}]`,
    reference: String.raw`x=\pm\frac{\pi}{6}+2\pi k;\ x=\pm\frac{3\pi}{4}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{13\pi}{4};\frac{23\pi}{6};\frac{25\pi}{6}.`,
    explanation: String.raw`**1. Формула приведения и двойного угла.**

\[
\cos(\pi-2x)=-\cos 2x
\]

\[
2+2\cos 2x=4\cos^2 x
\]

**2. Группируем.**

\[
4\cos^2 x+2\sqrt2\cos x-2\sqrt3\cos x-\sqrt6=0
\]

\[
(2\cos x+\sqrt2)(2\cos x-\sqrt3)=0
\]

**3. Решаем.**

\[
\cos x=\frac{\sqrt3}{2}\quad\text{или}\quad\cos x=-\frac{\sqrt2}{2}
\]

\[
x=\pm\frac{\pi}{6}+2\pi k,\quad x=\pm\frac{3\pi}{4}+2\pi k
\]

**4. Отбираем корни на отрезке** \([3\pi;\frac{9\pi}{2}]\).

\[
\boxed{x=\frac{13\pi}{4};\frac{23\pi}{6};\frac{25\pi}{6}}
\]`
  },

  {
    id: 60, // 8A88E1
    source: "Источник: Открытый банк ФИПИ. Номер: 8A88E1",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin^2x+\sqrt2\sin(x+\frac{\pi}{4})=\cos x`,
    interval: String.raw`[-2\pi;-\frac{\pi}{2}]`,
    reference: String.raw`x=-2\pi;-\pi;-\frac{5\pi}{6}.`,
    explanation: String.raw`**1. Раскрываем формулу синуса суммы.**

\[
\sin(x+\frac{\pi}{4})
=\sin x\frac{\sqrt2}{2}
+\cos x\frac{\sqrt2}{2}
\]

Следовательно:

\[
\sqrt2\sin(x+\frac{\pi}{4})
=\sin x+\cos x
\]

Подставляем:

\[
2\sin^2x+\sin x+\cos x=\cos x
\]

**2. Упрощаем уравнение.**

\[
2\sin^2x+\sin x=0
\]

Выносим общий множитель:

\[
\sin x(2\sin x+1)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\sin x=0
\]

\[
x=\pi k
\]

Второй случай:

\[
\sin x=-\frac12
\]

\[
x=\frac{7\pi}{6}+2\pi k
\]

или:

\[
x=\frac{11\pi}{6}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-2\pi;-\pi;-\frac{5\pi}{6}}
    \]
    `
  },
  {
    id: 61, // 4FF160
    source: "Источник: Открытый банк ФИПИ. Номер: 4FF160",
    type: 'Смешанное',
    equation: String.raw`49^{\sin x}=\left(\frac17\right)^{-\sqrt2\sin 2x}`,
    interval: String.raw`[2\pi;\frac{7\pi}{2}]`,
    reference: String.raw`x=2\pi;\frac{9\pi}{4};3\pi.`,
    explanation: String.raw`**1. Приводим степени к одинаковому основанию.**

\[
49=7^2,\qquad \frac17=7^{-1}
\]

\[
7^{2\sin x}=7^{\sqrt2\sin 2x}
\]

Приравниваем показатели:

\[
2\sin x=\sqrt2\sin 2x
\]

**2. Применяем формулу двойного угла.**

\[
2\sin x=2\sqrt2\sin x\cos x
\]

\[
2\sin x(1-\sqrt2\cos x)=0
\]

**3. Решаем два уравнения.**

\[
\sin x=0
\]

\[
x=\pi k
\]

Второй случай:

\[
\cos x=\frac{\sqrt2}{2}
\]

\[
x=\pm\frac{\pi}{4}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=2\pi;\frac{9\pi}{4};3\pi}
    \]
    `
  },

  {
    id: 62, // 78516C
    source: "Источник: Открытый банк ФИПИ. Номер: 78516C",
    type: 'Тригонометрическое',
    equation: String.raw`1-\cos 2x+\sqrt2\sin x=\sqrt2-2\sin(x+\pi)`,
    interval: String.raw`[-3\pi;-\frac{3\pi}{2}]`,
    reference: String.raw`x=-\frac{11\pi}{4};-\frac{9\pi}{4};-\frac{3\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулы приведения.**

\[
\cos 2x=1-2\sin^2x
\]

\[
\sin(x+\pi)=-\sin x
\]

Получаем:

\[
2\sin^2x+\sqrt2\sin x
=\sqrt2+2\sin x
\]

**2. Переносим всё в левую часть.**

\[
2\sin^2x+(\sqrt2-2)\sin x-\sqrt2=0
\]

**3. Решаем квадратное уравнение.**

\[
(\sin x-1)(2\sin x+\sqrt2)=0
\]

Следовательно:

\[
\sin x=1
\]

или:

\[
\sin x=-\frac{\sqrt2}{2}
\]

Общие решения:

\[
x=\frac{\pi}{2}+2\pi k
\]

\[
x=-\frac{\pi}{4}+2\pi k
\]

\[
x=\frac{5\pi}{4}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-\frac{11\pi}{4};-\frac{9\pi}{4};-\frac{3\pi}{2}}
    \]
    `
  },

  {
    id: 63, // D7FC6F
    source: "Источник: Открытый банк ФИПИ. Номер: D7FC6F",
    type: 'Тригонометрическое',
    equation: String.raw`2\sin(x+\frac{\pi}{3})-\sqrt3\cos 2x=\sin x+\sqrt3`,
    interval: String.raw`[-2\pi;-\frac{\pi}{2}]`,
    reference: String.raw`x=-\frac{5\pi}{3};-\frac{3\pi}{2};-\frac{\pi}{2}.`,
    explanation: String.raw`**1. Раскрываем формулу синуса суммы.**

\[
2\sin(x+\frac{\pi}{3})
=\sin x+\sqrt3\cos x
\]

Подставляем:

\[
\sin x+\sqrt3\cos x-\sqrt3\cos2x
=\sin x+\sqrt3
\]

**2. Сокращаем одинаковые слагаемые.**

\[
\cos x-\cos2x=1
\]

Используем формулу:

\[
\cos2x=2\cos^2x-1
\]

Получаем:

\[
\cos x-2\cos^2x+1=1
\]

\[
\cos x(1-2\cos x)=0
\]

**3. Решаем два уравнения.**

\[
\cos x=0
\]

\[
x=\frac{\pi}{2}+\pi k
\]

Второй случай:

\[
\cos x=\frac12
\]

\[
x=\pm\frac{\pi}{3}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-\frac{5\pi}{3};-\frac{3\pi}{2};-\frac{\pi}{2}}
    \]
    `
  },

  {
    id: 64, // C19C6E
    source: "Источник: Открытый банк ФИПИ. Номер: C19C6E",
    type: 'Тригонометрическое',
    equation: String.raw`\cos^2x+\sin^2(x-\frac{\pi}{4})=\frac12`,
    interval: String.raw`[5\pi;6\pi]`,
    reference: String.raw`x=\frac{21\pi}{4};\frac{11\pi}{2}.`,
    explanation: String.raw`**1. Раскрываем квадраты через формулы двойного угла.**

\[
\cos^2x=\frac{1+\cos2x}{2}
\]

\[
\sin^2(x-\frac{\pi}{4})
=\frac{1-\cos(2x-\frac{\pi}{2})}{2}
\]

Учитываем:

\[
\cos(2x-\frac{\pi}{2})=\sin2x
\]

**2. Подставляем и упрощаем.**

\[
\frac{1+\cos2x}{2}
+\frac{1-\sin2x}{2}
=\frac12
\]

\[
\cos2x-\sin2x=-1
\]

**3. Применяем формулу суммы.**

\[
\sqrt2\cos(2x+\frac{\pi}{4})=-1
\]

\[
\cos(2x+\frac{\pi}{4})
=-\frac{\sqrt2}{2}
\]

Отсюда:

\[
2x+\frac{\pi}{4}
=\frac{3\pi}{4}+2\pi k
\]

или:

\[
2x+\frac{\pi}{4}
=\frac{5\pi}{4}+2\pi k
\]

Следовательно:

\[
x=\frac{\pi}{4}+\pi k
\]

или:

\[
x=\frac{\pi}{2}+\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=\frac{21\pi}{4};\frac{11\pi}{2}}
    \]
    `
  },

  {
    id: 65, // 4EFD3D
    source: "Источник: Открытый банк ФИПИ. Номер: 4EFD3D",
    type: 'Тригонометрическое',
    equation: String.raw`\sin 2x+\sqrt2\sin(x+\pi)=0`,
    interval: String.raw`[-4\pi;-\frac{5\pi}{2}]`,
    reference: String.raw`x=-4\pi;-\frac{15\pi}{4};-3\pi.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(x+\pi)=-\sin x
\]

Получаем:

\[
\sin2x-\sqrt2\sin x=0
\]

**2. Раскрываем синус двойного угла.**

\[
2\sin x\cos x-\sqrt2\sin x=0
\]

Выносим общий множитель:

\[
\sin x(2\cos x-\sqrt2)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\sin x=0
\]

\[
x=\pi k
\]

Второй случай:

\[
\cos x=\frac{\sqrt2}{2}
\]

\[
x=\pm\frac{\pi}{4}+2\pi k
\]

**4. Отбираем корни.**

\[
\boxed{x=-4\pi;-\frac{15\pi}{4};-3\pi}
    \]
    `
  },

  {
    id: 66, // 716236
    source: "Источник: Открытый банк ФИПИ. Номер: 716236",
    type: 'Тригонометрическое',
    equation: String.raw`1-\cos 2x+\sqrt3\sin x=\sqrt3-2\sin(x-\pi)`,
    interval: String.raw`[-5\pi;-\frac{7\pi}{2}]`,
    reference: String.raw`x=-\frac{14\pi}{3};-\frac{13\pi}{3};-\frac{7\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулы приведения.**

\[
\cos2x=1-2\sin^2x
\]

\[
\sin(x-\pi)=-\sin x
\]

Подставляем:

\[
2\sin^2x+\sqrt3\sin x
=\sqrt3+2\sin x
\]

**2. Переносим всё в левую часть.**

\[
2\sin^2x+(\sqrt3-2)\sin x-\sqrt3=0
\]

**3. Раскладываем на множители.**

\[
(\sin x-1)(2\sin x+\sqrt3)=0
\]

Следовательно:

\[
\sin x=1
\]

или:

\[
\sin x=-\frac{\sqrt3}{2}
\]

**4. Записываем общие решения.**

Первый случай:

\[
x=\frac{\pi}{2}+2\pi k
\]

Второй случай:

\[
x=\frac{4\pi}{3}+2\pi k
\]

или:

\[
x=\frac{5\pi}{3}+2\pi k
\]

**5. Отбираем корни.**

\[
\boxed{x=-\frac{14\pi}{3};-\frac{13\pi}{3};-\frac{7\pi}{2}}
    \]
    `
  }
]