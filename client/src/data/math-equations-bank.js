// Задание 13 ЕГЭ (профиль): банк уравнений для тренажёра.
//
// Заполни объекты ниже. Поля:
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
    ` 
  },

  {
    id: 2, // 638272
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
    ` 
  },

  {
    id: 3, // 617B18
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
    ` 
  },

  {
    id: 4, // AD8FD9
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
    ` 
  },

  {
    id: 5, // A6BC58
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
    ` 
  },

  {
    id: 6, // B2FAAF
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
    ` 
  },

  {
    id: 7, // F22045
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
    ` 
  },

  {
    id: 8, // 1CAE46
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
    ` 
  },

  {
    id: 9, // A1A34D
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
    ` 
  },

  {
    id: 10, // 0448F1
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
    `
  },
  {
    id: 11, // 5c5cF2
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
    `
  },

  {
    id: 12, // 913eF3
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
    `
  },

  {
    id: 13, // EE74FD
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
    `
  },

  {
    id: 14, // 6671FD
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
    `
  },

  {
    id: 15, // 8413F6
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
    `
  },

  {
    id: 16, // 54D407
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
    `
  },

  {
    id: 17, // 3BB500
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
    `
  },

  {
    id: 18, // 712A7B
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
    `
  },

  {
    id: 19, // 209e7e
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
    `
  },

  {
    id: 20, // D1D574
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
    `
  }
]