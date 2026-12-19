export const MATH_EQUATION_BANK = [
  {
    id: 1,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`2\cos^3x+\sqrt2\cos^2x-2\cos x-\sqrt2=0`,
    interval: String.raw`[\frac{3\pi}{2};3\pi]`,
    reference: String.raw`x=\pm\frac{3\pi}{4}+2\pi k;\ x=\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=2\pi;\ \frac{11\pi}{4};\ 3\pi.`,
    explanation: String.raw`**1. Группируем слагаемые.**

\[
\cos^2x(2\cos x+\sqrt2)-(2\cos x+\sqrt2)=0
\]

Выносим общий множитель:

\[
(2\cos x+\sqrt2)(\cos^2x-1)=0
\]

**2. Решаем два уравнения.**

Первый случай:

\[
2\cos x+\sqrt2=0
\]

\[
\cos x=-\frac{\sqrt2}{2}
\]

Отсюда:

\[
x=\pm\frac{3\pi}{4}+2\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
\cos^2x=1
\]
Тогда \(\sin x=0\):

\[
x=\pi k,\quad k\in\mathbb Z
\]

**3. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{3\pi}{2}\le x\le 3\pi
\]

Серия \(x=\frac{3\pi}{4}+2\pi k\):

\[
\frac{3\pi}{2}\le \frac{3\pi}{4}+2\pi k\le 3\pi
\]

\[
\frac{3}{8}\le k\le \frac{9}{8}
\]

Целые \(k=1\). Получаем \(x=\frac{11\pi}{4}\).

Серия \(x=-\frac{3\pi}{4}+2\pi k\):

\[
\frac{3\pi}{2}\le -\frac{3\pi}{4}+2\pi k\le 3\pi
\]

\[
\frac{9}{8}\le k\le \frac{15}{8}
\]

Целых значений \(k\) нет, корней в этой серии нет.

Серия \(x=\pi k\):

\[
\frac{3\pi}{2}\le \pi k\le 3\pi
\]

\[
\frac{3}{2}\le k\le 3
\]

Целые \(k=2,\ 3\). Получаем \(x=2\pi;\ 3\pi\).

\[
\boxed{x=2\pi;\ \frac{11\pi}{4};\ 3\pi}
\]
`
  },
  {
    id: 2,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sqrt2\sin(x+\frac{\pi}{4})+2\cos(\pi+x)=0`,
    interval: String.raw`[3\pi;\frac{9\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{4}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{13\pi}{4};\ \frac{17\pi}{4}.`,
    explanation: String.raw`**1. Раскрываем синус суммы и применяем формулу приведения.**

\[
\sin(x+\frac{\pi}{4})=\frac{\sqrt2}{2}(\sin x+\cos x),\qquad\cos(\pi+x)=-\cos x
\]

Подставляем:

\[
\sin x+\cos x-2\cos x=0
\]

**2. Приводим подобные слагаемые.**

\[
\sin x-\cos x=0
\]

**3. Делим на косинус.**

Если \(\cos x=0\), то из уравнения следует \(\sin x=0\), что невозможно одновременно. Делим на \(\cos x\ne0\):

\[
\tan x-1=0
\]

**4. Решаем уравнение.**

\[
\tan x=1
\]

\[
x=\frac{\pi}{4}+\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
3\pi\le x\le \frac{9\pi}{2}
\]

Серия \(x=\frac{\pi}{4}+\pi k\):

\[
3\pi\le \frac{\pi}{4}+\pi k\le \frac{9\pi}{2}
\]

\[
\frac{11}{4}\le k\le \frac{17}{4}
\]

Целые \(k=3,\ 4\). Получаем \(x=\frac{13\pi}{4};\ \frac{17\pi}{4}\).

\[
\boxed{x=\frac{13\pi}{4};\ \frac{17\pi}{4}}
\]
`
  },
  {
    id: 3,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`2\sin^3x-\sqrt3\sin^2x-2\sin x+\sqrt3=0`,
    interval: String.raw`[4\pi;\frac{11\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{3}+2\pi k;\ x=\frac{2\pi}{3}+2\pi k;\ x=\frac{\pi}{2}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{13\pi}{3};\ \frac{9\pi}{2};\ \frac{14\pi}{3};\ \frac{11\pi}{2}.`,
    explanation: String.raw`**1. Группируем слагаемые.**

\[
\sin^2x(2\sin x-\sqrt3)-(2\sin x-\sqrt3)=0
\]

Выносим общий множитель:

\[
(2\sin x-\sqrt3)(\sin^2x-1)=0
\]

**2. Решаем два уравнения.**

Первый случай:

\[
2\sin x-\sqrt3=0
\]

\[
\sin x=\frac{\sqrt3}{2}
\]

Отсюда:

\[
x=\frac{\pi}{3}+2\pi k
\]

или

\[
x=\frac{2\pi}{3}+2\pi k
\]

Второй случай:

\[
\sin^2x=1
\]
Тогда \(\cos x=0\):

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

**3. Отбираем корни на отрезке.**

Отрезок:

\[
4\pi\le x\le \frac{11\pi}{2}
\]

Серия \(x=\frac{\pi}{3}+2\pi k\):

\[
4\pi\le \frac{\pi}{3}+2\pi k\le \frac{11\pi}{2}
\]

\[
\frac{11}{6}\le k\le \frac{31}{12}
\]

Целые \(k=2\). Получаем \(x=\frac{13\pi}{3}\).

Серия \(x=\frac{2\pi}{3}+2\pi k\):

\[
4\pi\le \frac{2\pi}{3}+2\pi k\le \frac{11\pi}{2}
\]

\[
\frac{5}{3}\le k\le \frac{29}{12}
\]

Целые \(k=2\). Получаем \(x=\frac{14\pi}{3}\).

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
4\pi\le \frac{\pi}{2}+\pi k\le \frac{11\pi}{2}
\]

\[
\frac{7}{2}\le k\le 5
\]

Целые \(k=4,\ 5\). Получаем \(x=\frac{9\pi}{2};\ \frac{11\pi}{2}\).

\[
\boxed{x=\frac{13\pi}{3};\ \frac{9\pi}{2};\ \frac{14\pi}{3};\ \frac{11\pi}{2}}
\]
`
  },
  {
    id: 4,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`2^{\sin 2x}=\left(\frac12\right)^{\sqrt2\sin x}`,
    interval: String.raw`[0;\frac{3\pi}{2}]`,
    reference: String.raw`x=\pi k;\ x=\pm\frac{3\pi}{4}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=0;\ \frac{3\pi}{4};\ \pi;\ \frac{5\pi}{4}.`,
    explanation: String.raw`**1. Приводим степени к одному основанию.**

\[
2^{\sin 2x}=2^{-\sqrt2\sin x}
\]
Приравниваем показатели:

\[
\sin 2x=-\sqrt2\sin x
\]

**2. Раскладываем на множители.**

\[
2\sin x\cos x+\sqrt2\sin x=0
\]

\[
\sin x(2\cos x+\sqrt2)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\sin x=0
\]

Отсюда:

\[
x=\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
2\cos x+\sqrt2=0
\]

\[
\cos x=-\frac{\sqrt2}{2}
\]

Отсюда:

\[
x=\pm\frac{3\pi}{4}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
0\le x\le \frac{3\pi}{2}
\]

Серия \(x=\pi k\):

\[
0\le \pi k\le \frac{3\pi}{2}
\]

\[
0\le k\le \frac{3}{2}
\]

Целые \(k=0,\ 1\). Получаем \(x=0;\ \pi\).

Серия \(x=\frac{3\pi}{4}+2\pi k\):

\[
0\le \frac{3\pi}{4}+2\pi k\le \frac{3\pi}{2}
\]

\[
-\frac{3}{8}\le k\le \frac{3}{8}
\]

Целые \(k=0\). Получаем \(x=\frac{3\pi}{4}\).

Серия \(x=-\frac{3\pi}{4}+2\pi k\):

\[
0\le -\frac{3\pi}{4}+2\pi k\le \frac{3\pi}{2}
\]

\[
\frac{3}{8}\le k\le \frac{9}{8}
\]

Целые \(k=1\). Получаем \(x=\frac{5\pi}{4}\).

\[
\boxed{x=0;\ \frac{3\pi}{4};\ \pi;\ \frac{5\pi}{4}}
\]
`
  },
  {
    id: 5,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x+\sin(-x)=0`,
    interval: String.raw`[\frac{\pi}{2};2\pi]`,
    reference: String.raw`x=-\frac{\pi}{2}+2\pi k;\ x=\frac{\pi}{6}+2\pi k;\ x=\frac{5\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{5\pi}{6};\ \frac{3\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(-x)=-\sin x
\]

Подставляем:

\[
\cos 2x-\sin x=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=1-2\sin^2x
\]

Получаем:

\[
1-2\sin^2x-\sin x=0
\]

Обозначим \(t=\sin x\), \(|t|\le1\):

\[
2t^2+t-1=0
\]

**3. Решаем квадратное уравнение.**

\[
D=1^2-8\cdot(-1)=9
\]

\[
t_{1,2}=\frac{-1\pm3}{4}
\]

\[
t_1=-1,\qquad t_2=\frac{1}{2}
\]

**4. Возвращаемся к исходной переменной.**

Для \(t=-1\):

\[
\sin x=-1
\]

Отсюда:

\[
x=-\frac{\pi}{2}+2\pi k,\quad k\in\mathbb Z
\]

Для \(t=\frac{1}{2}\):

\[
\sin x=\frac12
\]

Отсюда:

\[
x=\frac{\pi}{6}+2\pi k
\]

или

\[
x=\frac{5\pi}{6}+2\pi k
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{\pi}{2}\le x\le 2\pi
\]

Серия \(x=-\frac{\pi}{2}+2\pi k\):

\[
\frac{\pi}{2}\le -\frac{\pi}{2}+2\pi k\le 2\pi
\]

\[
\frac{1}{2}\le k\le \frac{5}{4}
\]

Целые \(k=1\). Получаем \(x=\frac{3\pi}{2}\).

Серия \(x=\frac{\pi}{6}+2\pi k\):

\[
\frac{\pi}{2}\le \frac{\pi}{6}+2\pi k\le 2\pi
\]

\[
\frac{1}{6}\le k\le \frac{11}{12}
\]

Целых значений \(k\) нет, корней в этой серии нет.

Серия \(x=\frac{5\pi}{6}+2\pi k\):

\[
\frac{\pi}{2}\le \frac{5\pi}{6}+2\pi k\le 2\pi
\]

\[
-\frac{1}{6}\le k\le \frac{7}{12}
\]

Целые \(k=0\). Получаем \(x=\frac{5\pi}{6}\).

\[
\boxed{x=\frac{5\pi}{6};\ \frac{3\pi}{2}}
\]
`
  },
  {
    id: 6,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`9^{\sin x}-4\cdot3^{\sin x}+3=0`,
    interval: String.raw`[-7\pi;-\frac{11\pi}{2}]`,
    reference: String.raw`x=\pi k;\ x=\frac{\pi}{2}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-7\pi;\ -6\pi;\ -\frac{11\pi}{2}.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

Обозначим \(t=3^{\sin x},\ t>0\). Тогда \(9^{\sin x}=t^2\):

\[
t^2-4t+3=0
\]

**2. Решаем квадратное уравнение.**

\[
(t-1)(t-3)=0
\]

\[
t=1\quad\text{или}\quad t=3
\]

**3. Возвращаемся к исходной переменной.**

\[
3^{\sin x}=1\Rightarrow\sin x=0
\]
Отсюда:

\[
x=\pi k,\quad k\in\mathbb Z
\]

\[
3^{\sin x}=3\Rightarrow\sin x=1
\]
Отсюда:

\[
x=\frac{\pi}{2}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-7\pi\le x\le -\frac{11\pi}{2}
\]

Серия \(x=\pi k\):

\[
-7\pi\le \pi k\le -\frac{11\pi}{2}
\]

\[
-7\le k\le -\frac{11}{2}
\]

Целые \(k=-7,\ -6\). Получаем \(x=-7\pi;\ -6\pi\).

Серия \(x=\frac{\pi}{2}+2\pi k\):

\[
-7\pi\le \frac{\pi}{2}+2\pi k\le -\frac{11\pi}{2}
\]

\[
-\frac{15}{4}\le k\le -3
\]

Целые \(k=-3\). Получаем \(x=-\frac{11\pi}{2}\).

\[
\boxed{x=-7\pi;\ -6\pi;\ -\frac{11\pi}{2}}
\]
`
  },
  {
    id: 7,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`\left(\frac19\right)^{\cos x}=3^{-\sqrt2\sin 2x}`,
    interval: String.raw`[-2\pi;-\frac{\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=\frac{\pi}{4}+2\pi k;\ x=\frac{3\pi}{4}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{7\pi}{4};\ -\frac{3\pi}{2};\ -\frac{5\pi}{4};\ -\frac{\pi}{2}.`,
    explanation: String.raw`**1. Приводим степени к одному основанию.**

\[
3^{-2\cos x}=3^{-\sqrt2\sin 2x}
\]
Приравниваем показатели:

\[
2\cos x=\sqrt2\sin 2x
\]

**2. Раскладываем на множители.**

\[
2\cos x=2\sqrt2\sin x\cos x
\]

\[
2\cos x(1-\sqrt2\sin x)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\cos x=0
\]

Отсюда:

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
\sin x=\frac{1}{\sqrt2}=\frac{\sqrt2}{2}
\]

\[
\sin x=\frac{\sqrt2}{2}
\]

Отсюда:

\[
x=\frac{\pi}{4}+2\pi k
\]

или

\[
x=\frac{3\pi}{4}+2\pi k
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-2\pi\le x\le -\frac{\pi}{2}
\]

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
-2\pi\le \frac{\pi}{2}+\pi k\le -\frac{\pi}{2}
\]

\[
-\frac{5}{2}\le k\le -1
\]

Целые \(k=-2,\ -1\). Получаем \(x=-\frac{3\pi}{2};\ -\frac{\pi}{2}\).

Серия \(x=\frac{\pi}{4}+2\pi k\):

\[
-2\pi\le \frac{\pi}{4}+2\pi k\le -\frac{\pi}{2}
\]

\[
-\frac{9}{8}\le k\le -\frac{3}{8}
\]

Целые \(k=-1\). Получаем \(x=-\frac{7\pi}{4}\).

Серия \(x=\frac{3\pi}{4}+2\pi k\):

\[
-2\pi\le \frac{3\pi}{4}+2\pi k\le -\frac{\pi}{2}
\]

\[
-\frac{11}{8}\le k\le -\frac{5}{8}
\]

Целые \(k=-1\). Получаем \(x=-\frac{5\pi}{4}\).

\[
\boxed{x=-\frac{7\pi}{4};\ -\frac{3\pi}{2};\ -\frac{5\pi}{4};\ -\frac{\pi}{2}}
\]
`
  },
  {
    id: 8,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`\frac{7^{\cos 2x}-7^{1-\sqrt3\sin x}}{\sqrt{-\cos x}}=0`,
    interval: String.raw`[-\frac{11\pi}{2};-4\pi]`,
    reference: String.raw`x=\pi+2\pi k;\ x=\frac{2\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{16\pi}{3};\ -5\pi.`,
    explanation: String.raw`**1. Находим область допустимых значений.**

Выражение под корнем должно быть положительным:

\[
-\cos x>0\Rightarrow\cos x<0
\]

**2. Приравниваем числитель к нулю.**

\[
\cos 2x=1-\sqrt3\sin x
\]
Применяем формулу двойного угла:

\[
1-2\sin^2x=1-\sqrt3\sin x
\]

\[
\sin x(\sqrt3-2\sin x)=0
\]

**3. Решаем два уравнения с учётом ОДЗ.**

Первый случай \(\sin x=0\):

\[
x=\pi k
\]
Условие \(\cos x<0\) выполняется при:

\[
x=\pi+2\pi k,\quad k\in\mathbb Z
\]

Второй случай \(\sin x=\frac{\sqrt3}{2}\):

\[
x=\frac{\pi}{3}+2\pi k\quad\text{или}\quad x=\frac{2\pi}{3}+2\pi k
\]
Условие \(\cos x<0\) выполняется при:

\[
x=\frac{2\pi}{3}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{11\pi}{2}\le x\le -4\pi
\]

Серия \(x=\pi+2\pi k\):

\[
-\frac{11\pi}{2}\le \pi+2\pi k\le -4\pi
\]

\[
-\frac{13}{4}\le k\le -\frac{5}{2}
\]

Целые \(k=-3\). Получаем \(x=-5\pi\).

Серия \(x=\frac{2\pi}{3}+2\pi k\):

\[
-\frac{11\pi}{2}\le \frac{2\pi}{3}+2\pi k\le -4\pi
\]

\[
-\frac{37}{12}\le k\le -\frac{7}{3}
\]

Целые \(k=-3\). Получаем \(x=-\frac{16\pi}{3}\).

\[
\boxed{x=-\frac{16\pi}{3};\ -5\pi}
\]
`
  },
  {
    id: 9,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sqrt3\tan^2x+(\sqrt3-1)\tan x-1=0`,
    interval: String.raw`[\frac{5\pi}{2};4\pi]`,
    reference: String.raw`x=-\frac{\pi}{4}+\pi k;\ x=\frac{\pi}{6}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{11\pi}{4};\ \frac{19\pi}{6};\ \frac{15\pi}{4}.`,
    explanation: String.raw`**1. Выполняем замену.**

Обозначим \(t=\tan x\):

\[
\sqrt3t^2+(\sqrt3-1)t-1=0
\]

**2. Решаем квадратное уравнение.**

\[
D=(\sqrt3-1)^2+4\sqrt3=4+2\sqrt3=(\sqrt3+1)^2
\]

\[
t_{1,2}=\frac{1-\sqrt3\pm(\sqrt3+1)}{2\sqrt3}
\]

\[
t_1=-1,\qquad t_2=\frac{1}{\sqrt3}
\]

**3. Возвращаемся к исходной переменной.**

Случай \(\tan x=-1\):

\[
x=-\frac{\pi}{4}+\pi k,\quad k\in\mathbb Z
\]

Случай \(\tan x=\frac{1}{\sqrt3}\):

\[
x=\frac{\pi}{6}+\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{5\pi}{2}\le x\le 4\pi
\]

Серия \(x=-\frac{\pi}{4}+\pi k\):

\[
\frac{5\pi}{2}\le -\frac{\pi}{4}+\pi k\le 4\pi
\]

\[
\frac{11}{4}\le k\le \frac{17}{4}
\]

Целые \(k=3,\ 4\). Получаем \(x=\frac{11\pi}{4};\ \frac{15\pi}{4}\).

Серия \(x=\frac{\pi}{6}+\pi k\):

\[
\frac{5\pi}{2}\le \frac{\pi}{6}+\pi k\le 4\pi
\]

\[
\frac{7}{3}\le k\le \frac{23}{6}
\]

Целые \(k=3\). Получаем \(x=\frac{19\pi}{6}\).

\[
\boxed{x=\frac{11\pi}{4};\ \frac{19\pi}{6};\ \frac{15\pi}{4}}
\]
`
  },
  {
    id: 10,
    source: "Claude",
    type: "Логарифмическое",
    equation: String.raw`\log_3(1-\cos 2x)=\log_3(\sqrt3\sin x)`,
    interval: String.raw`[\frac{3\pi}{2};3\pi]`,
    reference: String.raw`x=\frac{\pi}{3}+2\pi k;\ x=\frac{2\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{7\pi}{3};\ \frac{8\pi}{3}.`,
    explanation: String.raw`**1. Находим область допустимых значений.**

Оба аргумента логарифмов положительны:

\[
\sqrt3\sin x>0\Rightarrow\sin x>0
\]
Тогда \(1-\cos 2x=2\sin^2x>0\) выполняется автоматически.

**2. Приравниваем аргументы.**

\[
1-\cos 2x=\sqrt3\sin x
\]
Применяем формулу двойного угла:

\[
2\sin^2x=\sqrt3\sin x
\]

\[
\sin x(2\sin x-\sqrt3)=0
\]

**3. Решаем с учётом ОДЗ.**

Корни \(\sin x=0\) не подходят, так как нужно \(\sin x>0\).

Остаётся:

\[
\sin x=\frac{\sqrt3}{2}
\]

\[
x=\frac{\pi}{3}+2\pi k\quad\text{или}\quad x=\frac{2\pi}{3}+2\pi k
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{3\pi}{2}\le x\le 3\pi
\]

Серия \(x=\frac{\pi}{3}+2\pi k\):

\[
\frac{3\pi}{2}\le \frac{\pi}{3}+2\pi k\le 3\pi
\]

\[
\frac{7}{12}\le k\le \frac{4}{3}
\]

Целые \(k=1\). Получаем \(x=\frac{7\pi}{3}\).

Серия \(x=\frac{2\pi}{3}+2\pi k\):

\[
\frac{3\pi}{2}\le \frac{2\pi}{3}+2\pi k\le 3\pi
\]

\[
\frac{5}{12}\le k\le \frac{7}{6}
\]

Целые \(k=1\). Получаем \(x=\frac{8\pi}{3}\).

\[
\boxed{x=\frac{7\pi}{3};\ \frac{8\pi}{3}}
\]
`
  },
  {
    id: 11,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x+3\cos(-x)-1=0`,
    interval: String.raw`[-\pi;\frac{\pi}{2}]`,
    reference: String.raw`x=\pm\frac{\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{\pi}{3};\ \frac{\pi}{3}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(-x)=\cos x
\]

Подставляем:

\[
\cos 2x+3\cos x-1=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=2\cos^2x-1
\]

Получаем:

\[
2\cos^2x-1+3\cos x-1=0
\]

Обозначим \(t=\cos x\), \(|t|\le1\):

\[
2t^2+3t-2=0
\]

**3. Решаем квадратное уравнение.**

\[
D=3^2-8\cdot(-2)=25
\]

\[
t_{1,2}=\frac{-3\pm5}{4}
\]

\[
t_1=-2,\qquad t_2=\frac{1}{2}
\]

Корень \(t=-2\) не подходит: \(|\cos x|\le1\).

**4. Возвращаемся к исходной переменной.**

Для \(t=\frac{1}{2}\):

\[
\cos x=\frac12
\]

Отсюда:

\[
x=\pm\frac{\pi}{3}+2\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-\pi\le x\le \frac{\pi}{2}
\]

Серия \(x=\frac{\pi}{3}+2\pi k\):

\[
-\pi\le \frac{\pi}{3}+2\pi k\le \frac{\pi}{2}
\]

\[
-\frac{2}{3}\le k\le \frac{1}{12}
\]

Целые \(k=0\). Получаем \(x=\frac{\pi}{3}\).

Серия \(x=-\frac{\pi}{3}+2\pi k\):

\[
-\pi\le -\frac{\pi}{3}+2\pi k\le \frac{\pi}{2}
\]

\[
-\frac{1}{3}\le k\le \frac{5}{12}
\]

Целые \(k=0\). Получаем \(x=-\frac{\pi}{3}\).

\[
\boxed{x=-\frac{\pi}{3};\ \frac{\pi}{3}}
\]
`
  },
  {
    id: 12,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x+6\sin(\pi+x)-5=0`,
    interval: String.raw`[-\frac{13\pi}{2};-5\pi]`,
    reference: String.raw`x=-\frac{\pi}{2}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{13\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(\pi+x)=-\sin x
\]

Подставляем:

\[
\cos 2x-6\sin x-5=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=1-2\sin^2x
\]

Получаем:

\[
1-2\sin^2x-6\sin x-5=0
\]

Обозначим \(t=\sin x\), \(|t|\le1\):

\[
2t^2+6t+4=0
\]

**3. Решаем квадратное уравнение.**

\[
D=6^2-8\cdot4=4
\]

\[
t_{1,2}=\frac{-6\pm2}{4}
\]

\[
t_1=-2,\qquad t_2=-1
\]

Корень \(t=-2\) не подходит: \(|\sin x|\le1\).

**4. Возвращаемся к исходной переменной.**

Для \(t=-1\):

\[
\sin x=-1
\]

Отсюда:

\[
x=-\frac{\pi}{2}+2\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{13\pi}{2}\le x\le -5\pi
\]

Серия \(x=-\frac{\pi}{2}+2\pi k\):

\[
-\frac{13\pi}{2}\le -\frac{\pi}{2}+2\pi k\le -5\pi
\]

\[
-3\le k\le -\frac{9}{4}
\]

Целые \(k=-3\). Получаем \(x=-\frac{13\pi}{2}\).

\[
\boxed{x=-\frac{13\pi}{2}}
\]
`
  },
  {
    id: 13,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`\frac{2^{\cos 2x}-2^{\sqrt2\cos x-1}}{\sqrt{-\sin x}}=0`,
    interval: String.raw`[-\frac{9\pi}{2};-3\pi]`,
    reference: String.raw`x=-\frac{\pi}{2}+2\pi k;\ x=-\frac{\pi}{4}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{9\pi}{2};\ -\frac{17\pi}{4}.`,
    explanation: String.raw`**1. Находим область допустимых значений.**

Выражение под корнем должно быть положительным:

\[
-\sin x>0\Rightarrow\sin x<0
\]

**2. Приравниваем числитель к нулю.**

\[
2^{\cos 2x}=2^{\sqrt2\cos x-1}
\]

\[
\cos 2x=\sqrt2\cos x-1
\]
Применяем формулу двойного угла:

\[
2\cos^2x-1=\sqrt2\cos x-1
\]

\[
\cos x(2\cos x-\sqrt2)=0
\]

**3. Решаем два уравнения с учётом ОДЗ.**

Первый случай \(\cos x=0\):

\[
x=\frac{\pi}{2}+\pi k
\]
Условие \(\sin x<0\) выполняется при:

\[
x=-\frac{\pi}{2}+2\pi k,\quad k\in\mathbb Z
\]

Второй случай \(\cos x=\frac{\sqrt2}{2}\):

\[
x=\pm\frac{\pi}{4}+2\pi k
\]
Условие \(\sin x<0\) выполняется при:

\[
x=-\frac{\pi}{4}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{9\pi}{2}\le x\le -3\pi
\]

Серия \(x=-\frac{\pi}{2}+2\pi k\):

\[
-\frac{9\pi}{2}\le -\frac{\pi}{2}+2\pi k\le -3\pi
\]

\[
-2\le k\le -\frac{5}{4}
\]

Целые \(k=-2\). Получаем \(x=-\frac{9\pi}{2}\).

Серия \(x=-\frac{\pi}{4}+2\pi k\):

\[
-\frac{9\pi}{2}\le -\frac{\pi}{4}+2\pi k\le -3\pi
\]

\[
-\frac{17}{8}\le k\le -\frac{11}{8}
\]

Целые \(k=-2\). Получаем \(x=-\frac{17\pi}{4}\).

\[
\boxed{x=-\frac{9\pi}{2};\ -\frac{17\pi}{4}}
\]
`
  },
  {
    id: 14,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`2\sin^3x+\sqrt3\sin^2x-2\sin x-\sqrt3=0`,
    interval: String.raw`[\frac{13\pi}{2};8\pi]`,
    reference: String.raw`x=-\frac{\pi}{3}+2\pi k;\ x=-\frac{2\pi}{3}+2\pi k;\ x=\frac{\pi}{2}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{13\pi}{2};\ \frac{22\pi}{3};\ \frac{15\pi}{2};\ \frac{23\pi}{3}.`,
    explanation: String.raw`**1. Группируем слагаемые.**

\[
\sin^2x(2\sin x+\sqrt3)-(2\sin x+\sqrt3)=0
\]

Выносим общий множитель:

\[
(2\sin x+\sqrt3)(\sin^2x-1)=0
\]

**2. Решаем два уравнения.**

Первый случай:

\[
2\sin x+\sqrt3=0
\]

\[
\sin x=-\frac{\sqrt3}{2}
\]

Отсюда:

\[
x=-\frac{\pi}{3}+2\pi k
\]

или

\[
x=-\frac{2\pi}{3}+2\pi k
\]

Второй случай:

\[
\sin^2x=1
\]
Тогда \(\cos x=0\):

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

**3. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{13\pi}{2}\le x\le 8\pi
\]

Серия \(x=-\frac{\pi}{3}+2\pi k\):

\[
\frac{13\pi}{2}\le -\frac{\pi}{3}+2\pi k\le 8\pi
\]

\[
\frac{41}{12}\le k\le \frac{25}{6}
\]

Целые \(k=4\). Получаем \(x=\frac{23\pi}{3}\).

Серия \(x=-\frac{2\pi}{3}+2\pi k\):

\[
\frac{13\pi}{2}\le -\frac{2\pi}{3}+2\pi k\le 8\pi
\]

\[
\frac{43}{12}\le k\le \frac{13}{3}
\]

Целые \(k=4\). Получаем \(x=\frac{22\pi}{3}\).

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
\frac{13\pi}{2}\le \frac{\pi}{2}+\pi k\le 8\pi
\]

\[
6\le k\le \frac{15}{2}
\]

Целые \(k=6,\ 7\). Получаем \(x=\frac{13\pi}{2};\ \frac{15\pi}{2}\).

\[
\boxed{x=\frac{13\pi}{2};\ \frac{22\pi}{3};\ \frac{15\pi}{2};\ \frac{23\pi}{3}}
\]
`
  },
  {
    id: 15,
    source: "Claude",
    type: "Логарифмическое",
    equation: String.raw`\frac{2\log_2^2(\sin x)+3\log_2(\sin x)+1}{2\cos x-\sqrt2}=0`,
    interval: String.raw`[-\frac{13\pi}{2};-5\pi]`,
    reference: String.raw`x=\frac{3\pi}{4}+2\pi k;\ x=\frac{\pi}{6}+2\pi k;\ x=\frac{5\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{35\pi}{6};\ -\frac{21\pi}{4};\ -\frac{31\pi}{6}.`,
    explanation: String.raw`**1. Находим область допустимых значений.**

Аргумент логарифма положителен, знаменатель не равен нулю:

\[
\sin x>0,\qquad\cos x\ne\frac{\sqrt2}{2}
\]

**2. Приравниваем числитель к нулю.**

Обозначим \(t=\log_2(\sin x)\):

\[
2t^2+3t+1=0
\]

\[
D=9-8=1
\]

\[
t_{1,2}=\frac{-3\pm1}{4}
\]

\[
t_1=-\frac12,\qquad t_2=-1
\]

**3. Возвращаемся к исходной переменной.**

\[
\log_2(\sin x)=-\frac12\Rightarrow\sin x=\frac{\sqrt2}{2}
\]

\[
x=\frac{\pi}{4}+2\pi k\quad\text{или}\quad x=\frac{3\pi}{4}+2\pi k
\]

\[
\log_2(\sin x)=-1\Rightarrow\sin x=\frac12
\]

\[
x=\frac{\pi}{6}+2\pi k\quad\text{или}\quad x=\frac{5\pi}{6}+2\pi k
\]

**4. Проверяем знаменатель.**

При \(x=\frac{\pi}{4}+2\pi k\) получаем \(\cos x=\frac{\sqrt2}{2}\), знаменатель равен нулю. Эту серию исключаем.

У остальных серий \(\cos x\ne\frac{\sqrt2}{2}\).

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{13\pi}{2}\le x\le -5\pi
\]

Серия \(x=\frac{3\pi}{4}+2\pi k\):

\[
-\frac{13\pi}{2}\le \frac{3\pi}{4}+2\pi k\le -5\pi
\]

\[
-\frac{29}{8}\le k\le -\frac{23}{8}
\]

Целые \(k=-3\). Получаем \(x=-\frac{21\pi}{4}\).

Серия \(x=\frac{\pi}{6}+2\pi k\):

\[
-\frac{13\pi}{2}\le \frac{\pi}{6}+2\pi k\le -5\pi
\]

\[
-\frac{10}{3}\le k\le -\frac{31}{12}
\]

Целые \(k=-3\). Получаем \(x=-\frac{35\pi}{6}\).

Серия \(x=\frac{5\pi}{6}+2\pi k\):

\[
-\frac{13\pi}{2}\le \frac{5\pi}{6}+2\pi k\le -5\pi
\]

\[
-\frac{11}{3}\le k\le -\frac{35}{12}
\]

Целые \(k=-3\). Получаем \(x=-\frac{31\pi}{6}\).

\[
\boxed{x=-\frac{35\pi}{6};\ -\frac{21\pi}{4};\ -\frac{31\pi}{6}}
\]
`
  },
  {
    id: 16,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x-2\cos(\pi-x)+1=0`,
    interval: String.raw`[-\frac{15\pi}{2};-6\pi]`,
    reference: String.raw`x=\pi+2\pi k;\ x=\frac{\pi}{2}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{15\pi}{2};\ -7\pi;\ -\frac{13\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(\pi-x)=-\cos x
\]

Подставляем:

\[
\cos 2x+2\cos x+1=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=2\cos^2x-1
\]

Получаем:

\[
2\cos^2x-1+2\cos x+1=0
\]

Обозначим \(t=\cos x\), \(|t|\le1\):

\[
2t^2+2t=0
\]

**3. Решаем квадратное уравнение.**

\[
D=2^2-8\cdot0=4
\]

\[
t_{1,2}=\frac{-2\pm2}{4}
\]

\[
t_1=-1,\qquad t_2=0
\]

**4. Возвращаемся к исходной переменной.**

Для \(t=-1\):

\[
\cos x=-1
\]

Отсюда:

\[
x=\pi+2\pi k,\quad k\in\mathbb Z
\]

Для \(t=0\):

\[
\cos x=0
\]

Отсюда:

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{15\pi}{2}\le x\le -6\pi
\]

Серия \(x=\pi+2\pi k\):

\[
-\frac{15\pi}{2}\le \pi+2\pi k\le -6\pi
\]

\[
-\frac{17}{4}\le k\le -\frac{7}{2}
\]

Целые \(k=-4\). Получаем \(x=-7\pi\).

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
-\frac{15\pi}{2}\le \frac{\pi}{2}+\pi k\le -6\pi
\]

\[
-8\le k\le -\frac{13}{2}
\]

Целые \(k=-8,\ -7\). Получаем \(x=-\frac{15\pi}{2};\ -\frac{13\pi}{2}\).

\[
\boxed{x=-\frac{15\pi}{2};\ -7\pi;\ -\frac{13\pi}{2}}
\]
`
  },
  {
    id: 17,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`4^{\cos x}-3\cdot2^{\cos x}+2=0`,
    interval: String.raw`[\frac{9\pi}{2};6\pi]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{9\pi}{2};\ \frac{11\pi}{2};\ 6\pi.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

Обозначим \(t=2^{\cos x},\ t>0\). Тогда \(4^{\cos x}=t^2\):

\[
t^2-3t+2=0
\]

**2. Решаем квадратное уравнение.**

\[
(t-1)(t-2)=0
\]

\[
t=1\quad\text{или}\quad t=2
\]

**3. Возвращаемся к исходной переменной.**

\[
2^{\cos x}=1\Rightarrow\cos x=0
\]

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

\[
2^{\cos x}=2\Rightarrow\cos x=1
\]

\[
x=2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{9\pi}{2}\le x\le 6\pi
\]

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
\frac{9\pi}{2}\le \frac{\pi}{2}+\pi k\le 6\pi
\]

\[
4\le k\le \frac{11}{2}
\]

Целые \(k=4,\ 5\). Получаем \(x=\frac{9\pi}{2};\ \frac{11\pi}{2}\).

Серия \(x=2\pi k\):

\[
\frac{9\pi}{2}\le 2\pi k\le 6\pi
\]

\[
\frac{9}{4}\le k\le 3
\]

Целые \(k=3\). Получаем \(x=6\pi\).

\[
\boxed{x=\frac{9\pi}{2};\ \frac{11\pi}{2};\ 6\pi}
\]
`
  },
  {
    id: 18,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sqrt3\tan^2x-(\sqrt3+1)\tan x+1=0`,
    interval: String.raw`[\frac{9\pi}{2};6\pi]`,
    reference: String.raw`x=\frac{\pi}{4}+\pi k;\ x=\frac{\pi}{6}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{31\pi}{6};\ \frac{21\pi}{4}.`,
    explanation: String.raw`**1. Выполняем замену.**

Обозначим \(t=\tan x\):

\[
\sqrt3t^2-(\sqrt3+1)t+1=0
\]

**2. Решаем квадратное уравнение.**

\[
D=(\sqrt3+1)^2-4\sqrt3=4-2\sqrt3=(\sqrt3-1)^2
\]

\[
t_{1,2}=\frac{\sqrt3+1\pm(\sqrt3-1)}{2\sqrt3}
\]

\[
t_1=1,\qquad t_2=\frac{1}{\sqrt3}
\]

**3. Возвращаемся к исходной переменной.**

Случай \(\tan x=1\):

\[
x=\frac{\pi}{4}+\pi k,\quad k\in\mathbb Z
\]

Случай \(\tan x=\frac{1}{\sqrt3}\):

\[
x=\frac{\pi}{6}+\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{9\pi}{2}\le x\le 6\pi
\]

Серия \(x=\frac{\pi}{4}+\pi k\):

\[
\frac{9\pi}{2}\le \frac{\pi}{4}+\pi k\le 6\pi
\]

\[
\frac{17}{4}\le k\le \frac{23}{4}
\]

Целые \(k=5\). Получаем \(x=\frac{21\pi}{4}\).

Серия \(x=\frac{\pi}{6}+\pi k\):

\[
\frac{9\pi}{2}\le \frac{\pi}{6}+\pi k\le 6\pi
\]

\[
\frac{13}{3}\le k\le \frac{35}{6}
\]

Целые \(k=5\). Получаем \(x=\frac{31\pi}{6}\).

\[
\boxed{x=\frac{31\pi}{6};\ \frac{21\pi}{4}}
\]
`
  },
  {
    id: 19,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x-6\cos(2\pi-x)+5=0`,
    interval: String.raw`[-\frac{11\pi}{2};-4\pi]`,
    reference: String.raw`x=2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-4\pi.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(2\pi-x)=\cos x
\]

Подставляем:

\[
\cos 2x-6\cos x+5=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=2\cos^2x-1
\]

Получаем:

\[
2\cos^2x-1-6\cos x+5=0
\]

Обозначим \(t=\cos x\), \(|t|\le1\):

\[
2t^2-6t+4=0
\]

**3. Решаем квадратное уравнение.**

\[
D=-6^2-8\cdot4=4
\]

\[
t_{1,2}=\frac{6\pm2}{4}
\]

\[
t_1=1,\qquad t_2=2
\]

Корень \(t=2\) не подходит: \(|\cos x|\le1\).

**4. Возвращаемся к исходной переменной.**

Для \(t=1\):

\[
\cos x=1
\]

Отсюда:

\[
x=2\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{11\pi}{2}\le x\le -4\pi
\]

Серия \(x=2\pi k\):

\[
-\frac{11\pi}{2}\le 2\pi k\le -4\pi
\]

\[
-\frac{11}{4}\le k\le -2
\]

Целые \(k=-2\). Получаем \(x=-4\pi\).

\[
\boxed{x=-4\pi}
\]
`
  },
  {
    id: 20,
    source: "Claude",
    type: "Показательное",
    equation: String.raw`125^x-30\cdot5^x+5^{3-x}=0`,
    interval: String.raw`[\log_5 2;2]`,
    reference: String.raw`x=\frac12\ \text{или}\ x=1;\quad на отрезке:\ x=\frac{1}{2};\ 1.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

Обозначим \(t=5^x,\ t>0\). Тогда:

\[
125^x=t^3,\qquad 5^{3-x}=\frac{125}{t}
\]

\[
t^3-30t+\frac{125}{t}=0
\]
Умножаем на \(t\):

\[
t^4-30t^2+125=0
\]

**2. Решаем уравнение.**

Обозначим \(y=t^2>0\):

\[
y^2-30y+125=0
\]

\[
D=900-500=400
\]

\[
y_{1,2}=\frac{30\pm20}{2}
\]

\[
t^2=5\quad\text{или}\quad t^2=25
\]
Так как \(t^2=25^x\):

\[
25^x=5\Rightarrow x=\frac12
\]

\[
25^x=25\Rightarrow x=1
\]

**3. Отбираем корни на отрезке.**

Сравним корни с концами отрезка.

Корень \(x=\frac12=\log_5\sqrt5\). Так как \(2<\sqrt5\), получаем:

\[
\log_5 2<\frac12<1<2
\]
Оба корня принадлежат отрезку.
`
  },
  {
    id: 21,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`2\sin^3x+\sqrt2\sin^2x-2\sin x-\sqrt2=0`,
    interval: String.raw`[6\pi;\frac{15\pi}{2}]`,
    reference: String.raw`x=-\frac{\pi}{4}+2\pi k;\ x=-\frac{3\pi}{4}+2\pi k;\ x=\frac{\pi}{2}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{13\pi}{2};\ \frac{29\pi}{4};\ \frac{15\pi}{2}.`,
    explanation: String.raw`**1. Группируем слагаемые.**

\[
\sin^2x(2\sin x+\sqrt2)-(2\sin x+\sqrt2)=0
\]

Выносим общий множитель:

\[
(2\sin x+\sqrt2)(\sin^2x-1)=0
\]

**2. Решаем два уравнения.**

Первый случай:

\[
2\sin x+\sqrt2=0
\]

\[
\sin x=-\frac{\sqrt2}{2}
\]

Отсюда:

\[
x=-\frac{\pi}{4}+2\pi k
\]

или

\[
x=-\frac{3\pi}{4}+2\pi k
\]

Второй случай:

\[
\sin^2x=1
\]
Тогда \(\cos x=0\):

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

**3. Отбираем корни на отрезке.**

Отрезок:

\[
6\pi\le x\le \frac{15\pi}{2}
\]

Серия \(x=-\frac{\pi}{4}+2\pi k\):

\[
6\pi\le -\frac{\pi}{4}+2\pi k\le \frac{15\pi}{2}
\]

\[
\frac{25}{8}\le k\le \frac{31}{8}
\]

Целых значений \(k\) нет, корней в этой серии нет.

Серия \(x=-\frac{3\pi}{4}+2\pi k\):

\[
6\pi\le -\frac{3\pi}{4}+2\pi k\le \frac{15\pi}{2}
\]

\[
\frac{27}{8}\le k\le \frac{33}{8}
\]

Целые \(k=4\). Получаем \(x=\frac{29\pi}{4}\).

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
6\pi\le \frac{\pi}{2}+\pi k\le \frac{15\pi}{2}
\]

\[
\frac{11}{2}\le k\le 7
\]

Целые \(k=6,\ 7\). Получаем \(x=\frac{13\pi}{2};\ \frac{15\pi}{2}\).

\[
\boxed{x=\frac{13\pi}{2};\ \frac{29\pi}{4};\ \frac{15\pi}{2}}
\]
`
  },
  {
    id: 22,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\tan^2x-(1+\sqrt3)\tan x+\sqrt3=0`,
    interval: String.raw`[\pi;\frac{5\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{4}+\pi k;\ x=\frac{\pi}{3}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{5\pi}{4};\ \frac{4\pi}{3};\ \frac{9\pi}{4};\ \frac{7\pi}{3}.`,
    explanation: String.raw`**1. Выполняем замену.**

Обозначим \(t=\tan x\):

\[
t^2-(1+\sqrt3)t+\sqrt3=0
\]

**2. Решаем квадратное уравнение.**

По теореме Виета сумма корней равна \(1+\sqrt3\), произведение равно \(\sqrt3\):

\[
t_1=1,\qquad t_2=\sqrt3
\]

**3. Возвращаемся к исходной переменной.**

Случай \(\tan x=1\):

\[
x=\frac{\pi}{4}+\pi k,\quad k\in\mathbb Z
\]

Случай \(\tan x=\sqrt3\):

\[
x=\frac{\pi}{3}+\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
\pi\le x\le \frac{5\pi}{2}
\]

Серия \(x=\frac{\pi}{4}+\pi k\):

\[
\pi\le \frac{\pi}{4}+\pi k\le \frac{5\pi}{2}
\]

\[
\frac{3}{4}\le k\le \frac{9}{4}
\]

Целые \(k=1,\ 2\). Получаем \(x=\frac{5\pi}{4};\ \frac{9\pi}{4}\).

Серия \(x=\frac{\pi}{3}+\pi k\):

\[
\pi\le \frac{\pi}{3}+\pi k\le \frac{5\pi}{2}
\]

\[
\frac{2}{3}\le k\le \frac{13}{6}
\]

Целые \(k=1,\ 2\). Получаем \(x=\frac{4\pi}{3};\ \frac{7\pi}{3}\).

\[
\boxed{x=\frac{5\pi}{4};\ \frac{4\pi}{3};\ \frac{9\pi}{4};\ \frac{7\pi}{3}}
\]
`
  },
  {
    id: 23,
    source: "Claude",
    type: "Показательное",
    equation: String.raw`27^x-10\cdot3^x+3^{2-x}=0`,
    interval: String.raw`[\log_4 3;2]`,
    reference: String.raw`x=0\ \text{или}\ x=1;\quad на отрезке:\ x=1.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

Обозначим \(t=3^x,\ t>0\). Тогда:

\[
27^x=t^3,\qquad 3^{2-x}=\frac{9}{t}
\]

\[
t^3-10t+\frac{9}{t}=0
\]
Умножаем на \(t\):

\[
t^4-10t^2+9=0
\]

**2. Решаем уравнение.**

Обозначим \(y=t^2>0\):

\[
y^2-10y+9=0
\]

\[
(y-1)(y-9)=0
\]

\[
t^2=1\quad\text{или}\quad t^2=9
\]
Так как \(t^2=9^x\):

\[
9^x=1\Rightarrow x=0
\]

\[
9^x=9\Rightarrow x=1
\]

**3. Отбираем корни на отрезке.**

Сравним корни с концами отрезка.

Корень \(x=0=\log_4 1\). Так как \(1<3\), получаем \(0<\log_4 3\). Корень не принадлежит отрезку.

Корень \(x=1=\log_4 4\). Так как \(3<4\), получаем:

\[
\log_4 3<1<2
\]
Корень принадлежит отрезку.
`
  },
  {
    id: 24,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x-2\sin(-x)-1=0`,
    interval: String.raw`[\frac{7\pi}{2};5\pi]`,
    reference: String.raw`x=\pi k;\ x=\frac{\pi}{2}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=4\pi;\ \frac{9\pi}{2};\ 5\pi.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(-x)=-\sin x
\]

Подставляем:

\[
\cos 2x+2\sin x-1=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=1-2\sin^2x
\]

Получаем:

\[
1-2\sin^2x+2\sin x-1=0
\]

Обозначим \(t=\sin x\), \(|t|\le1\):

\[
2t^2-2t=0
\]

**3. Решаем квадратное уравнение.**

\[
D=-2^2-8\cdot0=4
\]

\[
t_{1,2}=\frac{2\pm2}{4}
\]

\[
t_1=0,\qquad t_2=1
\]

**4. Возвращаемся к исходной переменной.**

Для \(t=0\):

\[
\sin x=0
\]

Отсюда:

\[
x=\pi k,\quad k\in\mathbb Z
\]

Для \(t=1\):

\[
\sin x=1
\]

Отсюда:

\[
x=\frac{\pi}{2}+2\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{7\pi}{2}\le x\le 5\pi
\]

Серия \(x=\pi k\):

\[
\frac{7\pi}{2}\le \pi k\le 5\pi
\]

\[
\frac{7}{2}\le k\le 5
\]

Целые \(k=4,\ 5\). Получаем \(x=4\pi;\ 5\pi\).

Серия \(x=\frac{\pi}{2}+2\pi k\):

\[
\frac{7\pi}{2}\le \frac{\pi}{2}+2\pi k\le 5\pi
\]

\[
\frac{3}{2}\le k\le \frac{9}{4}
\]

Целые \(k=2\). Получаем \(x=\frac{9\pi}{2}\).

\[
\boxed{x=4\pi;\ \frac{9\pi}{2};\ 5\pi}
\]
`
  },
  {
    id: 25,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sqrt3\tan^2x-2\tan x-\sqrt3=0`,
    interval: String.raw`[-\frac{7\pi}{2};-2\pi]`,
    reference: String.raw`x=\frac{\pi}{3}+\pi k;\ x=-\frac{\pi}{6}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{19\pi}{6};\ -\frac{8\pi}{3};\ -\frac{13\pi}{6}.`,
    explanation: String.raw`**1. Выполняем замену.**

Обозначим \(t=\tan x\):

\[
\sqrt3t^2-2t-\sqrt3=0
\]

**2. Решаем квадратное уравнение.**

\[
D=(-2)^2+4\cdot\sqrt3\cdot\sqrt3=16
\]

\[
t_{1,2}=\frac{2\pm4}{2\sqrt3}
\]

\[
t_1=\sqrt3,\qquad t_2=-\frac{1}{\sqrt3}
\]

**3. Возвращаемся к исходной переменной.**

Случай \(\tan x=\sqrt3\):

\[
x=\frac{\pi}{3}+\pi k,\quad k\in\mathbb Z
\]

Случай \(\tan x=-\frac{1}{\sqrt3}\):

\[
x=-\frac{\pi}{6}+\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{7\pi}{2}\le x\le -2\pi
\]

Серия \(x=\frac{\pi}{3}+\pi k\):

\[
-\frac{7\pi}{2}\le \frac{\pi}{3}+\pi k\le -2\pi
\]

\[
-\frac{23}{6}\le k\le -\frac{7}{3}
\]

Целые \(k=-3\). Получаем \(x=-\frac{8\pi}{3}\).

Серия \(x=-\frac{\pi}{6}+\pi k\):

\[
-\frac{7\pi}{2}\le -\frac{\pi}{6}+\pi k\le -2\pi
\]

\[
-\frac{10}{3}\le k\le -\frac{11}{6}
\]

Целые \(k=-3,\ -2\). Получаем \(x=-\frac{19\pi}{6};\ -\frac{13\pi}{6}\).

\[
\boxed{x=-\frac{19\pi}{6};\ -\frac{8\pi}{3};\ -\frac{13\pi}{6}}
\]
`
  },
  {
    id: 26,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`8^{\sin 2x}=2^{3\sqrt3\sin x}`,
    interval: String.raw`[\frac{7\pi}{2};5\pi]`,
    reference: String.raw`x=\pi k;\ x=\pm\frac{\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{23\pi}{6};\ 4\pi;\ \frac{25\pi}{6};\ 5\pi.`,
    explanation: String.raw`**1. Приводим степени к одному основанию.**

\[
2^{3\sin 2x}=2^{3\sqrt3\sin x}
\]
Приравниваем показатели и сокращаем на 3:

\[
\sin 2x=\sqrt3\sin x
\]

**2. Раскладываем на множители.**

\[
2\sin x\cos x-\sqrt3\sin x=0
\]

\[
\sin x(2\cos x-\sqrt3)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\sin x=0
\]

Отсюда:

\[
x=\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
2\cos x-\sqrt3=0
\]

\[
\cos x=\frac{\sqrt3}{2}
\]

Отсюда:

\[
x=\pm\frac{\pi}{6}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{7\pi}{2}\le x\le 5\pi
\]

Серия \(x=\pi k\):

\[
\frac{7\pi}{2}\le \pi k\le 5\pi
\]

\[
\frac{7}{2}\le k\le 5
\]

Целые \(k=4,\ 5\). Получаем \(x=4\pi;\ 5\pi\).

Серия \(x=\frac{\pi}{6}+2\pi k\):

\[
\frac{7\pi}{2}\le \frac{\pi}{6}+2\pi k\le 5\pi
\]

\[
\frac{5}{3}\le k\le \frac{29}{12}
\]

Целые \(k=2\). Получаем \(x=\frac{25\pi}{6}\).

Серия \(x=-\frac{\pi}{6}+2\pi k\):

\[
\frac{7\pi}{2}\le -\frac{\pi}{6}+2\pi k\le 5\pi
\]

\[
\frac{11}{6}\le k\le \frac{31}{12}
\]

Целые \(k=2\). Получаем \(x=\frac{23\pi}{6}\).

\[
\boxed{x=\frac{23\pi}{6};\ 4\pi;\ \frac{25\pi}{6};\ 5\pi}
\]
`
  },
  {
    id: 27,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`9^{\sin x}-10\cdot3^{\sin x}+9=0`,
    interval: String.raw`[-\frac{15\pi}{2};-6\pi]`,
    reference: String.raw`x=\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-7\pi;\ -6\pi.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

Обозначим \(t=3^{\sin x},\ t>0\). Тогда \(9^{\sin x}=t^2\):

\[
t^2-10t+9=0
\]

**2. Решаем квадратное уравнение.**

\[
(t-1)(t-9)=0
\]

\[
t=1\quad\text{или}\quad t=9
\]

**3. Возвращаемся к исходной переменной.**

\[
3^{\sin x}=1\Rightarrow\sin x=0
\]

\[
x=\pi k,\quad k\in\mathbb Z
\]

\[
3^{\sin x}=9\Rightarrow\sin x=2
\]
Это уравнение корней не имеет, так как \(|\sin x|\le1\).

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{15\pi}{2}\le x\le -6\pi
\]

Серия \(x=\pi k\):

\[
-\frac{15\pi}{2}\le \pi k\le -6\pi
\]

\[
-\frac{15}{2}\le k\le -6
\]

Целые \(k=-7,\ -6\). Получаем \(x=-7\pi;\ -6\pi\).

\[
\boxed{x=-7\pi;\ -6\pi}
\]
`
  },
  {
    id: 28,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x-\sin(2\pi-x)=0`,
    interval: String.raw`[\frac{11\pi}{2};7\pi]`,
    reference: String.raw`x=-\frac{\pi}{6}+2\pi k;\ x=-\frac{5\pi}{6}+2\pi k;\ x=\frac{\pi}{2}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{35\pi}{6};\ \frac{13\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(2\pi-x)=-\sin x
\]

Подставляем:

\[
\cos 2x+\sin x=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=1-2\sin^2x
\]

Получаем:

\[
1-2\sin^2x+\sin x=0
\]

Обозначим \(t=\sin x\), \(|t|\le1\):

\[
2t^2-t-1=0
\]

**3. Решаем квадратное уравнение.**

\[
D=-1^2-8\cdot(-1)=9
\]

\[
t_{1,2}=\frac{1\pm3}{4}
\]

\[
t_1=-\frac{1}{2},\qquad t_2=1
\]

**4. Возвращаемся к исходной переменной.**

Для \(t=-\frac{1}{2}\):

\[
\sin x=-\frac12
\]

Отсюда:

\[
x=-\frac{\pi}{6}+2\pi k
\]

или

\[
x=-\frac{5\pi}{6}+2\pi k
\]

Для \(t=1\):

\[
\sin x=1
\]

Отсюда:

\[
x=\frac{\pi}{2}+2\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{11\pi}{2}\le x\le 7\pi
\]

Серия \(x=-\frac{\pi}{6}+2\pi k\):

\[
\frac{11\pi}{2}\le -\frac{\pi}{6}+2\pi k\le 7\pi
\]

\[
\frac{17}{6}\le k\le \frac{43}{12}
\]

Целые \(k=3\). Получаем \(x=\frac{35\pi}{6}\).

Серия \(x=-\frac{5\pi}{6}+2\pi k\):

\[
\frac{11\pi}{2}\le -\frac{5\pi}{6}+2\pi k\le 7\pi
\]

\[
\frac{19}{6}\le k\le \frac{47}{12}
\]

Целых значений \(k\) нет, корней в этой серии нет.

Серия \(x=\frac{\pi}{2}+2\pi k\):

\[
\frac{11\pi}{2}\le \frac{\pi}{2}+2\pi k\le 7\pi
\]

\[
\frac{5}{2}\le k\le \frac{13}{4}
\]

Целые \(k=3\). Получаем \(x=\frac{13\pi}{2}\).

\[
\boxed{x=\frac{35\pi}{6};\ \frac{13\pi}{2}}
\]
`
  },
  {
    id: 29,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sin 2x=2\sin^2x`,
    interval: String.raw`[\pi;\frac{5\pi}{2}]`,
    reference: String.raw`x=\pi k;\ x=\frac{\pi}{4}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\pi;\ \frac{5\pi}{4};\ 2\pi;\ \frac{9\pi}{4}.`,
    explanation: String.raw`**1. Применяем формулу двойного угла.**

\[
2\sin x\cos x=2\sin^2x
\]
Переносим всё в одну часть и раскладываем на множители:

\[
2\sin x(\cos x-\sin x)=0
\]

**2. Решаем два уравнения.**

Первый случай:

\[
\sin x=0
\]

Отсюда:

\[
x=\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
\sin x=\cos x
\]
Здесь \(\cos x\ne0\). Делим на \(\cos x\):

\[
\tan x=1
\]

Отсюда:

\[
x=\frac{\pi}{4}+\pi k,\quad k\in\mathbb Z
\]

**3. Отбираем корни на отрезке.**

Отрезок:

\[
\pi\le x\le \frac{5\pi}{2}
\]

Серия \(x=\pi k\):

\[
\pi\le \pi k\le \frac{5\pi}{2}
\]

\[
1\le k\le \frac{5}{2}
\]

Целые \(k=1,\ 2\). Получаем \(x=\pi;\ 2\pi\).

Серия \(x=\frac{\pi}{4}+\pi k\):

\[
\pi\le \frac{\pi}{4}+\pi k\le \frac{5\pi}{2}
\]

\[
\frac{3}{4}\le k\le \frac{9}{4}
\]

Целые \(k=1,\ 2\). Получаем \(x=\frac{5\pi}{4};\ \frac{9\pi}{4}\).

\[
\boxed{x=\pi;\ \frac{5\pi}{4};\ 2\pi;\ \frac{9\pi}{4}}
\]
`
  },
  {
    id: 30,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`\left(\frac13\right)^{\sin 2x}=3^{\sqrt3\cos x}`,
    interval: String.raw`[-\frac{7\pi}{2};-2\pi]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=-\frac{\pi}{3}+2\pi k;\ x=-\frac{2\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{7\pi}{2};\ -\frac{8\pi}{3};\ -\frac{5\pi}{2};\ -\frac{7\pi}{3}.`,
    explanation: String.raw`**1. Приводим степени к одному основанию.**

\[
3^{-\sin 2x}=3^{\sqrt3\cos x}
\]
Приравниваем показатели:

\[
-\sin 2x=\sqrt3\cos x
\]

**2. Раскладываем на множители.**

\[
2\sin x\cos x+\sqrt3\cos x=0
\]

\[
\cos x(2\sin x+\sqrt3)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\cos x=0
\]

Отсюда:

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
2\sin x+\sqrt3=0
\]

\[
\sin x=-\frac{\sqrt3}{2}
\]

Отсюда:

\[
x=-\frac{\pi}{3}+2\pi k
\]

или

\[
x=-\frac{2\pi}{3}+2\pi k
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{7\pi}{2}\le x\le -2\pi
\]

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
-\frac{7\pi}{2}\le \frac{\pi}{2}+\pi k\le -2\pi
\]

\[
-4\le k\le -\frac{5}{2}
\]

Целые \(k=-4,\ -3\). Получаем \(x=-\frac{7\pi}{2};\ -\frac{5\pi}{2}\).

Серия \(x=-\frac{\pi}{3}+2\pi k\):

\[
-\frac{7\pi}{2}\le -\frac{\pi}{3}+2\pi k\le -2\pi
\]

\[
-\frac{19}{12}\le k\le -\frac{5}{6}
\]

Целые \(k=-1\). Получаем \(x=-\frac{7\pi}{3}\).

Серия \(x=-\frac{2\pi}{3}+2\pi k\):

\[
-\frac{7\pi}{2}\le -\frac{2\pi}{3}+2\pi k\le -2\pi
\]

\[
-\frac{17}{12}\le k\le -\frac{2}{3}
\]

Целые \(k=-1\). Получаем \(x=-\frac{8\pi}{3}\).

\[
\boxed{x=-\frac{7\pi}{2};\ -\frac{8\pi}{3};\ -\frac{5\pi}{2};\ -\frac{7\pi}{3}}
\]
`
  },
  {
    id: 31,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sin 2x-\sqrt2\sin(\pi+x)=0`,
    interval: String.raw`[5\pi;\frac{13\pi}{2}]`,
    reference: String.raw`x=\pi k;\ x=\pm\frac{3\pi}{4}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=5\pi;\ \frac{21\pi}{4};\ 6\pi.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(\pi+x)=-\sin x
\]

Подставляем:

\[
\sin 2x+\sqrt2\sin x=0
\]

**2. Раскладываем на множители.**

Применяем формулу двойного угла:

\[
2\sin x\cos x+\sqrt2\sin x=0
\]

Выносим общий множитель:

\[
\sin x(2\cos x+\sqrt2)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\sin x=0
\]
Отсюда:

\[
x=\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
2\cos x+\sqrt2=0
\]

\[
\cos x=-\frac{\sqrt2}{2}
\]

Отсюда:

\[
x=\pm\frac{3\pi}{4}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
5\pi\le x\le \frac{13\pi}{2}
\]

Серия \(x=\pi k\):

\[
5\pi\le \pi k\le \frac{13\pi}{2}
\]

\[
5\le k\le \frac{13}{2}
\]

Целые \(k=5,\ 6\). Получаем \(x=5\pi;\ 6\pi\).

Серия \(x=\frac{3\pi}{4}+2\pi k\):

\[
5\pi\le \frac{3\pi}{4}+2\pi k\le \frac{13\pi}{2}
\]

\[
\frac{17}{8}\le k\le \frac{23}{8}
\]

Целых значений \(k\) нет, корней в этой серии нет.

Серия \(x=-\frac{3\pi}{4}+2\pi k\):

\[
5\pi\le -\frac{3\pi}{4}+2\pi k\le \frac{13\pi}{2}
\]

\[
\frac{23}{8}\le k\le \frac{29}{8}
\]

Целые \(k=3\). Получаем \(x=\frac{21\pi}{4}\).

\[
\boxed{x=5\pi;\ \frac{21\pi}{4};\ 6\pi}
\]
`
  },
  {
    id: 32,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sin 2x+\sqrt3\sin(\frac{\pi}{2}+x)=0`,
    interval: String.raw`[-3\pi;-\frac{3\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=-\frac{\pi}{3}+2\pi k;\ x=-\frac{2\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{8\pi}{3};\ -\frac{5\pi}{2};\ -\frac{7\pi}{3};\ -\frac{3\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(\frac{\pi}{2}+x)=\cos x
\]

Подставляем:

\[
\sin 2x+\sqrt3\cos x=0
\]

**2. Раскладываем на множители.**

Применяем формулу двойного угла:

\[
2\sin x\cos x+\sqrt3\cos x=0
\]

Выносим общий множитель:

\[
\cos x(2\sin x+\sqrt3)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\cos x=0
\]
Отсюда:

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
2\sin x+\sqrt3=0
\]

\[
\sin x=-\frac{\sqrt3}{2}
\]

Отсюда:

\[
x=-\frac{\pi}{3}+2\pi k
\]

или

\[
x=-\frac{2\pi}{3}+2\pi k
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-3\pi\le x\le -\frac{3\pi}{2}
\]

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
-3\pi\le \frac{\pi}{2}+\pi k\le -\frac{3\pi}{2}
\]

\[
-\frac{7}{2}\le k\le -2
\]

Целые \(k=-3,\ -2\). Получаем \(x=-\frac{5\pi}{2};\ -\frac{3\pi}{2}\).

Серия \(x=-\frac{\pi}{3}+2\pi k\):

\[
-3\pi\le -\frac{\pi}{3}+2\pi k\le -\frac{3\pi}{2}
\]

\[
-\frac{4}{3}\le k\le -\frac{7}{12}
\]

Целые \(k=-1\). Получаем \(x=-\frac{7\pi}{3}\).

Серия \(x=-\frac{2\pi}{3}+2\pi k\):

\[
-3\pi\le -\frac{2\pi}{3}+2\pi k\le -\frac{3\pi}{2}
\]

\[
-\frac{7}{6}\le k\le -\frac{5}{12}
\]

Целые \(k=-1\). Получаем \(x=-\frac{8\pi}{3}\).

\[
\boxed{x=-\frac{8\pi}{3};\ -\frac{5\pi}{2};\ -\frac{7\pi}{3};\ -\frac{3\pi}{2}}
\]
`
  },
  {
    id: 33,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sin 2x+\sqrt3\sin(-x)=0`,
    interval: String.raw`[-7\pi;-\frac{11\pi}{2}]`,
    reference: String.raw`x=\pi k;\ x=\pm\frac{\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-7\pi;\ -\frac{37\pi}{6};\ -6\pi;\ -\frac{35\pi}{6}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(-x)=-\sin x
\]

Подставляем:

\[
\sin 2x-\sqrt3\sin x=0
\]

**2. Раскладываем на множители.**

Применяем формулу двойного угла:

\[
2\sin x\cos x-\sqrt3\sin x=0
\]

Выносим общий множитель:

\[
\sin x(2\cos x-\sqrt3)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\sin x=0
\]
Отсюда:

\[
x=\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
2\cos x-\sqrt3=0
\]

\[
\cos x=\frac{\sqrt3}{2}
\]

Отсюда:

\[
x=\pm\frac{\pi}{6}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-7\pi\le x\le -\frac{11\pi}{2}
\]

Серия \(x=\pi k\):

\[
-7\pi\le \pi k\le -\frac{11\pi}{2}
\]

\[
-7\le k\le -\frac{11}{2}
\]

Целые \(k=-7,\ -6\). Получаем \(x=-7\pi;\ -6\pi\).

Серия \(x=\frac{\pi}{6}+2\pi k\):

\[
-7\pi\le \frac{\pi}{6}+2\pi k\le -\frac{11\pi}{2}
\]

\[
-\frac{43}{12}\le k\le -\frac{17}{6}
\]

Целые \(k=-3\). Получаем \(x=-\frac{35\pi}{6}\).

Серия \(x=-\frac{\pi}{6}+2\pi k\):

\[
-7\pi\le -\frac{\pi}{6}+2\pi k\le -\frac{11\pi}{2}
\]

\[
-\frac{41}{12}\le k\le -\frac{8}{3}
\]

Целые \(k=-3\). Получаем \(x=-\frac{37\pi}{6}\).

\[
\boxed{x=-7\pi;\ -\frac{37\pi}{6};\ -6\pi;\ -\frac{35\pi}{6}}
\]
`
  },
  {
    id: 34,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`2\sin(x-\frac{\pi}{6})+4\cos x=0`,
    interval: String.raw`[-\frac{5\pi}{2};-\pi]`,
    reference: String.raw`x=-\frac{\pi}{3}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{7\pi}{3};\ -\frac{4\pi}{3}.`,
    explanation: String.raw`**1. Раскрываем синус суммы и применяем формулу приведения.**

\[
\sin(x-\frac{\pi}{6})=\frac{\sqrt3}{2}\sin x-\frac12\cos x
\]

Подставляем:

\[
\sqrt3\sin x-\cos x+4\cos x=0
\]

**2. Приводим подобные слагаемые.**

\[
\sqrt3\sin x+3\cos x=0
\]

**3. Делим на косинус.**

Если \(\cos x=0\), то из уравнения следует \(\sin x=0\), что невозможно одновременно. Делим на \(\cos x\ne0\):

\[
\sqrt3\tan x+3=0
\]

**4. Решаем уравнение.**

\[
\tan x=-\sqrt3
\]

\[
x=-\frac{\pi}{3}+\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{5\pi}{2}\le x\le -\pi
\]

Серия \(x=-\frac{\pi}{3}+\pi k\):

\[
-\frac{5\pi}{2}\le -\frac{\pi}{3}+\pi k\le -\pi
\]

\[
-\frac{13}{6}\le k\le -\frac{2}{3}
\]

Целые \(k=-2,\ -1\). Получаем \(x=-\frac{7\pi}{3};\ -\frac{4\pi}{3}\).

\[
\boxed{x=-\frac{7\pi}{3};\ -\frac{4\pi}{3}}
\]
`
  },
  {
    id: 35,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sin 2x+\sqrt2\cos(2\pi-x)=0`,
    interval: String.raw`[-2\pi;-\frac{\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=-\frac{\pi}{4}+2\pi k;\ x=-\frac{3\pi}{4}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{3\pi}{2};\ -\frac{3\pi}{4};\ -\frac{\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(2\pi-x)=\cos x
\]

Подставляем:

\[
\sin 2x+\sqrt2\cos x=0
\]

**2. Раскладываем на множители.**

Применяем формулу двойного угла:

\[
2\sin x\cos x+\sqrt2\cos x=0
\]

Выносим общий множитель:

\[
\cos x(2\sin x+\sqrt2)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\cos x=0
\]
Отсюда:

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
2\sin x+\sqrt2=0
\]

\[
\sin x=-\frac{\sqrt2}{2}
\]

Отсюда:

\[
x=-\frac{\pi}{4}+2\pi k
\]

или

\[
x=-\frac{3\pi}{4}+2\pi k
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-2\pi\le x\le -\frac{\pi}{2}
\]

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
-2\pi\le \frac{\pi}{2}+\pi k\le -\frac{\pi}{2}
\]

\[
-\frac{5}{2}\le k\le -1
\]

Целые \(k=-2,\ -1\). Получаем \(x=-\frac{3\pi}{2};\ -\frac{\pi}{2}\).

Серия \(x=-\frac{\pi}{4}+2\pi k\):

\[
-2\pi\le -\frac{\pi}{4}+2\pi k\le -\frac{\pi}{2}
\]

\[
-\frac{7}{8}\le k\le -\frac{1}{8}
\]

Целых значений \(k\) нет, корней в этой серии нет.

Серия \(x=-\frac{3\pi}{4}+2\pi k\):

\[
-2\pi\le -\frac{3\pi}{4}+2\pi k\le -\frac{\pi}{2}
\]

\[
-\frac{5}{8}\le k\le \frac{1}{8}
\]

Целые \(k=0\). Получаем \(x=-\frac{3\pi}{4}\).

\[
\boxed{x=-\frac{3\pi}{2};\ -\frac{3\pi}{4};\ -\frac{\pi}{2}}
\]
`
  },
  {
    id: 36,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x-\sin(\pi+x)-1=0`,
    interval: String.raw`[0;\frac{3\pi}{2}]`,
    reference: String.raw`x=\pi k;\ x=\frac{\pi}{6}+2\pi k;\ x=\frac{5\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=0;\ \frac{\pi}{6};\ \frac{5\pi}{6};\ \pi.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(\pi+x)=-\sin x
\]

Подставляем:

\[
\cos 2x+\sin x-1=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=1-2\sin^2x
\]

Получаем:

\[
1-2\sin^2x+\sin x-1=0
\]

Обозначим \(t=\sin x\), \(|t|\le1\):

\[
2t^2-t=0
\]

**3. Решаем квадратное уравнение.**

\[
D=-1^2-8\cdot0=1
\]

\[
t_{1,2}=\frac{1\pm1}{4}
\]

\[
t_1=0,\qquad t_2=\frac{1}{2}
\]

**4. Возвращаемся к исходной переменной.**

Для \(t=0\):

\[
\sin x=0
\]

Отсюда:

\[
x=\pi k,\quad k\in\mathbb Z
\]

Для \(t=\frac{1}{2}\):

\[
\sin x=\frac12
\]

Отсюда:

\[
x=\frac{\pi}{6}+2\pi k
\]

или

\[
x=\frac{5\pi}{6}+2\pi k
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
0\le x\le \frac{3\pi}{2}
\]

Серия \(x=\pi k\):

\[
0\le \pi k\le \frac{3\pi}{2}
\]

\[
0\le k\le \frac{3}{2}
\]

Целые \(k=0,\ 1\). Получаем \(x=0;\ \pi\).

Серия \(x=\frac{\pi}{6}+2\pi k\):

\[
0\le \frac{\pi}{6}+2\pi k\le \frac{3\pi}{2}
\]

\[
-\frac{1}{12}\le k\le \frac{2}{3}
\]

Целые \(k=0\). Получаем \(x=\frac{\pi}{6}\).

Серия \(x=\frac{5\pi}{6}+2\pi k\):

\[
0\le \frac{5\pi}{6}+2\pi k\le \frac{3\pi}{2}
\]

\[
-\frac{5}{12}\le k\le \frac{1}{3}
\]

Целые \(k=0\). Получаем \(x=\frac{5\pi}{6}\).

\[
\boxed{x=0;\ \frac{\pi}{6};\ \frac{5\pi}{6};\ \pi}
\]
`
  },
  {
    id: 37,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`9^{\cos^2x}-4\cdot3^{\cos^2x}+3=0`,
    interval: String.raw`[2\pi;\frac{7\pi}{2}]`,
    reference: String.raw`x=\frac{\pi k}{2},\ k\in\mathbb Z;\quad на отрезке:\ x=2\pi;\ \frac{5\pi}{2};\ 3\pi;\ \frac{7\pi}{2}.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

Обозначим \(t=3^{\cos^2x},\ t>0\). Тогда \(9^{\cos^2x}=t^2\):

\[
t^2-4t+3=0
\]

**2. Решаем квадратное уравнение.**

\[
(t-1)(t-3)=0
\]

\[
t=1\quad\text{или}\quad t=3
\]

**3. Возвращаемся к исходной переменной.**

\[
3^{\cos^2x}=1\Rightarrow\cos^2x=0\Rightarrow\cos x=0
\]

\[
x=\frac{\pi}{2}+\pi k
\]

\[
3^{\cos^2x}=3\Rightarrow\cos^2x=1\Rightarrow\sin x=0
\]

\[
x=\pi k
\]
Обе серии объединяются:

\[
x=\frac{\pi k}{2},\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
2\pi\le x\le \frac{7\pi}{2}
\]

Серия \(x=\frac{\pi k}{2}\):

\[
2\pi\le \frac{\pi k}{2}\le \frac{7\pi}{2}
\]

\[
4\le k\le 7
\]

Целые \(k=4,\ 5,\ 6,\ 7\). Получаем \(x=2\pi;\ \frac{5\pi}{2};\ 3\pi;\ \frac{7\pi}{2}\).

\[
\boxed{x=2\pi;\ \frac{5\pi}{2};\ 3\pi;\ \frac{7\pi}{2}}
\]
`
  },
  {
    id: 38,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\tan^2x+(\sqrt3-1)\tan x-\sqrt3=0`,
    interval: String.raw`[2\pi;\frac{7\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{4}+\pi k;\ x=-\frac{\pi}{3}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{9\pi}{4};\ \frac{8\pi}{3};\ \frac{13\pi}{4}.`,
    explanation: String.raw`**1. Выполняем замену.**

Обозначим \(t=\tan x\):

\[
t^2+(\sqrt3-1)t-\sqrt3=0
\]

**2. Решаем квадратное уравнение.**

По теореме Виета сумма корней равна \(1-\sqrt3\), произведение равно \(-\sqrt3\):

\[
t_1=1,\qquad t_2=-\sqrt3
\]

**3. Возвращаемся к исходной переменной.**

Случай \(\tan x=1\):

\[
x=\frac{\pi}{4}+\pi k,\quad k\in\mathbb Z
\]

Случай \(\tan x=-\sqrt3\):

\[
x=-\frac{\pi}{3}+\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
2\pi\le x\le \frac{7\pi}{2}
\]

Серия \(x=\frac{\pi}{4}+\pi k\):

\[
2\pi\le \frac{\pi}{4}+\pi k\le \frac{7\pi}{2}
\]

\[
\frac{7}{4}\le k\le \frac{13}{4}
\]

Целые \(k=2,\ 3\). Получаем \(x=\frac{9\pi}{4};\ \frac{13\pi}{4}\).

Серия \(x=-\frac{\pi}{3}+\pi k\):

\[
2\pi\le -\frac{\pi}{3}+\pi k\le \frac{7\pi}{2}
\]

\[
\frac{7}{3}\le k\le \frac{23}{6}
\]

Целые \(k=3\). Получаем \(x=\frac{8\pi}{3}\).

\[
\boxed{x=\frac{9\pi}{4};\ \frac{8\pi}{3};\ \frac{13\pi}{4}}
\]
`
  },
  {
    id: 39,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sin 2x-\sqrt3\sin(\frac{\pi}{2}-x)=0`,
    interval: String.raw`[-\frac{5\pi}{2};-\pi]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=\frac{\pi}{3}+2\pi k;\ x=\frac{2\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{5\pi}{2};\ -\frac{5\pi}{3};\ -\frac{3\pi}{2};\ -\frac{4\pi}{3}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(\frac{\pi}{2}-x)=\cos x
\]

Подставляем:

\[
\sin 2x-\sqrt3\cos x=0
\]

**2. Раскладываем на множители.**

Применяем формулу двойного угла:

\[
2\sin x\cos x-\sqrt3\cos x=0
\]

Выносим общий множитель:

\[
\cos x(2\sin x-\sqrt3)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\cos x=0
\]
Отсюда:

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
2\sin x-\sqrt3=0
\]

\[
\sin x=\frac{\sqrt3}{2}
\]

Отсюда:

\[
x=\frac{\pi}{3}+2\pi k
\]

или

\[
x=\frac{2\pi}{3}+2\pi k
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{5\pi}{2}\le x\le -\pi
\]

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
-\frac{5\pi}{2}\le \frac{\pi}{2}+\pi k\le -\pi
\]

\[
-3\le k\le -\frac{3}{2}
\]

Целые \(k=-3,\ -2\). Получаем \(x=-\frac{5\pi}{2};\ -\frac{3\pi}{2}\).

Серия \(x=\frac{\pi}{3}+2\pi k\):

\[
-\frac{5\pi}{2}\le \frac{\pi}{3}+2\pi k\le -\pi
\]

\[
-\frac{17}{12}\le k\le -\frac{2}{3}
\]

Целые \(k=-1\). Получаем \(x=-\frac{5\pi}{3}\).

Серия \(x=\frac{2\pi}{3}+2\pi k\):

\[
-\frac{5\pi}{2}\le \frac{2\pi}{3}+2\pi k\le -\pi
\]

\[
-\frac{19}{12}\le k\le -\frac{5}{6}
\]

Целые \(k=-1\). Получаем \(x=-\frac{4\pi}{3}\).

\[
\boxed{x=-\frac{5\pi}{2};\ -\frac{5\pi}{3};\ -\frac{3\pi}{2};\ -\frac{4\pi}{3}}
\]
`
  },
  {
    id: 40,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sin^2x=\sqrt3\sin x\cos x`,
    interval: String.raw`[\frac{5\pi}{2};4\pi]`,
    reference: String.raw`x=\pi k;\ x=\frac{\pi}{3}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=3\pi;\ \frac{10\pi}{3};\ 4\pi.`,
    explanation: String.raw`**1. Раскладываем на множители.**

\[
\sin^2x-\sqrt3\sin x\cos x=0
\]

\[
\sin x(\sin x-\sqrt3\cos x)=0
\]

**2. Решаем два уравнения.**

Первый случай:

\[
\sin x=0
\]

Отсюда:

\[
x=\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
\sin x=\sqrt3\cos x
\]
Здесь \(\cos x\ne0\) (иначе и \(\sin x=0\)). Делим на \(\cos x\):

\[
\tan x=\sqrt3
\]

Отсюда:

\[
x=\frac{\pi}{3}+\pi k,\quad k\in\mathbb Z
\]

**3. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{5\pi}{2}\le x\le 4\pi
\]

Серия \(x=\pi k\):

\[
\frac{5\pi}{2}\le \pi k\le 4\pi
\]

\[
\frac{5}{2}\le k\le 4
\]

Целые \(k=3,\ 4\). Получаем \(x=3\pi;\ 4\pi\).

Серия \(x=\frac{\pi}{3}+\pi k\):

\[
\frac{5\pi}{2}\le \frac{\pi}{3}+\pi k\le 4\pi
\]

\[
\frac{13}{6}\le k\le \frac{11}{3}
\]

Целые \(k=3\). Получаем \(x=\frac{10\pi}{3}\).

\[
\boxed{x=3\pi;\ \frac{10\pi}{3};\ 4\pi}
\]
`
  },
  {
    id: 41,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sin 2x-\sqrt3\cos(\frac{3\pi}{2}-x)=0`,
    interval: String.raw`[-\frac{3\pi}{2};0]`,
    reference: String.raw`x=\pi k;\ x=\pm\frac{5\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{7\pi}{6};\ -\pi;\ -\frac{5\pi}{6};\ 0.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(\frac{3\pi}{2}-x)=-\sin x
\]

Подставляем:

\[
\sin 2x+\sqrt3\sin x=0
\]

**2. Раскладываем на множители.**

Применяем формулу двойного угла:

\[
2\sin x\cos x+\sqrt3\sin x=0
\]

Выносим общий множитель:

\[
\sin x(2\cos x+\sqrt3)=0
\]

**3. Решаем два уравнения.**

Первый случай:

\[
\sin x=0
\]
Отсюда:

\[
x=\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
2\cos x+\sqrt3=0
\]

\[
\cos x=-\frac{\sqrt3}{2}
\]

Отсюда:

\[
x=\pm\frac{5\pi}{6}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{3\pi}{2}\le x\le 0
\]

Серия \(x=\pi k\):

\[
-\frac{3\pi}{2}\le \pi k\le 0
\]

\[
-\frac{3}{2}\le k\le 0
\]

Целые \(k=-1,\ 0\). Получаем \(x=-\pi;\ 0\).

Серия \(x=\frac{5\pi}{6}+2\pi k\):

\[
-\frac{3\pi}{2}\le \frac{5\pi}{6}+2\pi k\le 0
\]

\[
-\frac{7}{6}\le k\le -\frac{5}{12}
\]

Целые \(k=-1\). Получаем \(x=-\frac{7\pi}{6}\).

Серия \(x=-\frac{5\pi}{6}+2\pi k\):

\[
-\frac{3\pi}{2}\le -\frac{5\pi}{6}+2\pi k\le 0
\]

\[
-\frac{1}{3}\le k\le \frac{5}{12}
\]

Целые \(k=0\). Получаем \(x=-\frac{5\pi}{6}\).

\[
\boxed{x=-\frac{7\pi}{6};\ -\pi;\ -\frac{5\pi}{6};\ 0}
\]
`
  },
  {
    id: 42,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x+3\cos(2\pi-x)+2=0`,
    interval: String.raw`[-6\pi;-\frac{9\pi}{2}]`,
    reference: String.raw`x=\pi+2\pi k;\ x=\pm\frac{2\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{16\pi}{3};\ -5\pi;\ -\frac{14\pi}{3}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(2\pi-x)=\cos x
\]

Подставляем:

\[
\cos 2x+3\cos x+2=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=2\cos^2x-1
\]

Получаем:

\[
2\cos^2x-1+3\cos x+2=0
\]

Обозначим \(t=\cos x\), \(|t|\le1\):

\[
2t^2+3t+1=0
\]

**3. Решаем квадратное уравнение.**

\[
D=3^2-8\cdot1=1
\]

\[
t_{1,2}=\frac{-3\pm1}{4}
\]

\[
t_1=-1,\qquad t_2=-\frac{1}{2}
\]

**4. Возвращаемся к исходной переменной.**

Для \(t=-1\):

\[
\cos x=-1
\]

Отсюда:

\[
x=\pi+2\pi k,\quad k\in\mathbb Z
\]

Для \(t=-\frac{1}{2}\):

\[
\cos x=-\frac12
\]

Отсюда:

\[
x=\pm\frac{2\pi}{3}+2\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-6\pi\le x\le -\frac{9\pi}{2}
\]

Серия \(x=\pi+2\pi k\):

\[
-6\pi\le \pi+2\pi k\le -\frac{9\pi}{2}
\]

\[
-\frac{7}{2}\le k\le -\frac{11}{4}
\]

Целые \(k=-3\). Получаем \(x=-5\pi\).

Серия \(x=\frac{2\pi}{3}+2\pi k\):

\[
-6\pi\le \frac{2\pi}{3}+2\pi k\le -\frac{9\pi}{2}
\]

\[
-\frac{10}{3}\le k\le -\frac{31}{12}
\]

Целые \(k=-3\). Получаем \(x=-\frac{16\pi}{3}\).

Серия \(x=-\frac{2\pi}{3}+2\pi k\):

\[
-6\pi\le -\frac{2\pi}{3}+2\pi k\le -\frac{9\pi}{2}
\]

\[
-\frac{8}{3}\le k\le -\frac{23}{12}
\]

Целые \(k=-2\). Получаем \(x=-\frac{14\pi}{3}\).

\[
\boxed{x=-\frac{16\pi}{3};\ -5\pi;\ -\frac{14\pi}{3}}
\]
`
  },
  {
    id: 43,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`2\cos^3x-\sqrt3\cos^2x-2\cos x+\sqrt3=0`,
    interval: String.raw`[-8\pi;-\frac{13\pi}{2}]`,
    reference: String.raw`x=\pm\frac{\pi}{6}+2\pi k;\ x=\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-8\pi;\ -\frac{47\pi}{6};\ -7\pi.`,
    explanation: String.raw`**1. Группируем слагаемые.**

\[
\cos^2x(2\cos x-\sqrt3)-(2\cos x-\sqrt3)=0
\]

Выносим общий множитель:

\[
(2\cos x-\sqrt3)(\cos^2x-1)=0
\]

**2. Решаем два уравнения.**

Первый случай:

\[
2\cos x-\sqrt3=0
\]

\[
\cos x=\frac{\sqrt3}{2}
\]

Отсюда:

\[
x=\pm\frac{\pi}{6}+2\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
\cos^2x=1
\]
Тогда \(\sin x=0\):

\[
x=\pi k,\quad k\in\mathbb Z
\]

**3. Отбираем корни на отрезке.**

Отрезок:

\[
-8\pi\le x\le -\frac{13\pi}{2}
\]

Серия \(x=\frac{\pi}{6}+2\pi k\):

\[
-8\pi\le \frac{\pi}{6}+2\pi k\le -\frac{13\pi}{2}
\]

\[
-\frac{49}{12}\le k\le -\frac{10}{3}
\]

Целые \(k=-4\). Получаем \(x=-\frac{47\pi}{6}\).

Серия \(x=-\frac{\pi}{6}+2\pi k\):

\[
-8\pi\le -\frac{\pi}{6}+2\pi k\le -\frac{13\pi}{2}
\]

\[
-\frac{47}{12}\le k\le -\frac{19}{6}
\]

Целых значений \(k\) нет, корней в этой серии нет.

Серия \(x=\pi k\):

\[
-8\pi\le \pi k\le -\frac{13\pi}{2}
\]

\[
-8\le k\le -\frac{13}{2}
\]

Целые \(k=-8,\ -7\). Получаем \(x=-8\pi;\ -7\pi\).

\[
\boxed{x=-8\pi;\ -\frac{47\pi}{6};\ -7\pi}
\]
`
  },
  {
    id: 44,
    source: "Claude",
    type: "Показательное",
    equation: String.raw`8^x-10\cdot2^x+2^{4-x}=0`,
    interval: String.raw`[\log_3 2;\log_3 10]`,
    reference: String.raw`x=\frac12\ \text{или}\ x=\frac32;\quad на отрезке:\ x=\frac{3}{2}.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

Обозначим \(t=2^x,\ t>0\). Тогда:

\[
8^x=t^3,\qquad 2^{4-x}=\frac{16}{t}
\]

\[
t^3-10t+\frac{16}{t}=0
\]
Умножаем на \(t\):

\[
t^4-10t^2+16=0
\]

**2. Решаем уравнение.**

Обозначим \(y=t^2>0\):

\[
y^2-10y+16=0
\]

\[
(y-2)(y-8)=0
\]

\[
t^2=2\quad\text{или}\quad t^2=8
\]
Так как \(t^2=4^x\):

\[
4^x=2\Rightarrow x=\frac12
\]

\[
4^x=8\Rightarrow x=\frac32
\]

**3. Отбираем корни на отрезке.**

Сравним корни с концами отрезка.

Корень \(x=\frac12=\log_3\sqrt3\). Так как \(\sqrt3<2\), получаем \(\frac12<\log_3 2\). Корень не принадлежит отрезку.

Корень \(x=\frac32=\log_3\sqrt{27}\). Так как \(2<\sqrt{27}<10\), получаем:

\[
\log_3 2<\frac32<\log_3 10
\]
Корень принадлежит отрезку.
`
  },
  {
    id: 45,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x+3\cos(\pi-x)+2=0`,
    interval: String.raw`[-\frac{9\pi}{2};-3\pi]`,
    reference: String.raw`x=\pm\frac{\pi}{3}+2\pi k;\ x=2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{13\pi}{3};\ -4\pi;\ -\frac{11\pi}{3}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(\pi-x)=-\cos x
\]

Подставляем:

\[
\cos 2x-3\cos x+2=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=2\cos^2x-1
\]

Получаем:

\[
2\cos^2x-1-3\cos x+2=0
\]

Обозначим \(t=\cos x\), \(|t|\le1\):

\[
2t^2-3t+1=0
\]

**3. Решаем квадратное уравнение.**

\[
D=-3^2-8\cdot1=1
\]

\[
t_{1,2}=\frac{3\pm1}{4}
\]

\[
t_1=\frac{1}{2},\qquad t_2=1
\]

**4. Возвращаемся к исходной переменной.**

Для \(t=\frac{1}{2}\):

\[
\cos x=\frac12
\]

Отсюда:

\[
x=\pm\frac{\pi}{3}+2\pi k,\quad k\in\mathbb Z
\]

Для \(t=1\):

\[
\cos x=1
\]

Отсюда:

\[
x=2\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{9\pi}{2}\le x\le -3\pi
\]

Серия \(x=\frac{\pi}{3}+2\pi k\):

\[
-\frac{9\pi}{2}\le \frac{\pi}{3}+2\pi k\le -3\pi
\]

\[
-\frac{29}{12}\le k\le -\frac{5}{3}
\]

Целые \(k=-2\). Получаем \(x=-\frac{11\pi}{3}\).

Серия \(x=-\frac{\pi}{3}+2\pi k\):

\[
-\frac{9\pi}{2}\le -\frac{\pi}{3}+2\pi k\le -3\pi
\]

\[
-\frac{25}{12}\le k\le -\frac{4}{3}
\]

Целые \(k=-2\). Получаем \(x=-\frac{13\pi}{3}\).

Серия \(x=2\pi k\):

\[
-\frac{9\pi}{2}\le 2\pi k\le -3\pi
\]

\[
-\frac{9}{4}\le k\le -\frac{3}{2}
\]

Целые \(k=-2\). Получаем \(x=-4\pi\).

\[
\boxed{x=-\frac{13\pi}{3};\ -4\pi;\ -\frac{11\pi}{3}}
\]
`
  },
  {
    id: 46,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`\frac{5^{\cos 2x}-5^{1-\sqrt2\sin x}}{\sqrt{\cos x}}=0`,
    interval: String.raw`[4\pi;\frac{11\pi}{2}]`,
    reference: String.raw`x=2\pi k;\ x=\frac{\pi}{4}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=4\pi;\ \frac{17\pi}{4}.`,
    explanation: String.raw`**1. Находим область допустимых значений.**

Выражение под корнем должно быть положительным:

\[
\cos x>0
\]

**2. Приравниваем числитель к нулю.**

\[
\cos 2x=1-\sqrt2\sin x
\]
Применяем формулу двойного угла:

\[
1-2\sin^2x=1-\sqrt2\sin x
\]

\[
\sin x(\sqrt2-2\sin x)=0
\]

**3. Решаем два уравнения с учётом ОДЗ.**

Первый случай \(\sin x=0\):

\[
x=\pi k
\]
Условие \(\cos x>0\) выполняется при:

\[
x=2\pi k,\quad k\in\mathbb Z
\]

Второй случай \(\sin x=\frac{\sqrt2}{2}\):

\[
x=\frac{\pi}{4}+2\pi k\quad\text{или}\quad x=\frac{3\pi}{4}+2\pi k
\]
Условие \(\cos x>0\) выполняется при:

\[
x=\frac{\pi}{4}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
4\pi\le x\le \frac{11\pi}{2}
\]

Серия \(x=2\pi k\):

\[
4\pi\le 2\pi k\le \frac{11\pi}{2}
\]

\[
2\le k\le \frac{11}{4}
\]

Целые \(k=2\). Получаем \(x=4\pi\).

Серия \(x=\frac{\pi}{4}+2\pi k\):

\[
4\pi\le \frac{\pi}{4}+2\pi k\le \frac{11\pi}{2}
\]

\[
\frac{15}{8}\le k\le \frac{21}{8}
\]

Целые \(k=2\). Получаем \(x=\frac{17\pi}{4}\).

\[
\boxed{x=4\pi;\ \frac{17\pi}{4}}
\]
`
  },
  {
    id: 47,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`25^{\cos x}-26\cdot5^{\cos x}+25=0`,
    interval: String.raw`[-6\pi;-\frac{9\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{11\pi}{2};\ -\frac{9\pi}{2}.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

Обозначим \(t=5^{\cos x},\ t>0\). Тогда \(25^{\cos x}=t^2\):

\[
t^2-26t+25=0
\]

**2. Решаем квадратное уравнение.**

\[
(t-1)(t-25)=0
\]

\[
t=1\quad\text{или}\quad t=25
\]

**3. Возвращаемся к исходной переменной.**

\[
5^{\cos x}=1\Rightarrow\cos x=0
\]

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

\[
5^{\cos x}=25\Rightarrow\cos x=2
\]
Это уравнение корней не имеет, так как \(|\cos x|\le1\).

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-6\pi\le x\le -\frac{9\pi}{2}
\]

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
-6\pi\le \frac{\pi}{2}+\pi k\le -\frac{9\pi}{2}
\]

\[
-\frac{13}{2}\le k\le -5
\]

Целые \(k=-6,\ -5\). Получаем \(x=-\frac{11\pi}{2};\ -\frac{9\pi}{2}\).

\[
\boxed{x=-\frac{11\pi}{2};\ -\frac{9\pi}{2}}
\]
`
  },
  {
    id: 48,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`3\cdot9^{\sin x}-4\cdot3^{\sin x}+1=0`,
    interval: String.raw`[\frac{\pi}{2};2\pi]`,
    reference: String.raw`x=\pi k;\ x=-\frac{\pi}{2}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\pi;\ \frac{3\pi}{2};\ 2\pi.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

Обозначим \(t=3^{\sin x},\ t>0\). Тогда \(9^{\sin x}=t^2\):

\[
3t^2-4t+1=0
\]

**2. Решаем квадратное уравнение.**

\[
D=16-12=4
\]

\[
t_{1,2}=\frac{4\pm2}{6}
\]

\[
t_1=1,\qquad t_2=\frac13
\]

**3. Возвращаемся к исходной переменной.**

\[
3^{\sin x}=1\Rightarrow\sin x=0
\]

\[
x=\pi k,\quad k\in\mathbb Z
\]

\[
3^{\sin x}=\frac13\Rightarrow\sin x=-1
\]

\[
x=-\frac{\pi}{2}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{\pi}{2}\le x\le 2\pi
\]

Серия \(x=\pi k\):

\[
\frac{\pi}{2}\le \pi k\le 2\pi
\]

\[
\frac{1}{2}\le k\le 2
\]

Целые \(k=1,\ 2\). Получаем \(x=\pi;\ 2\pi\).

Серия \(x=-\frac{\pi}{2}+2\pi k\):

\[
\frac{\pi}{2}\le -\frac{\pi}{2}+2\pi k\le 2\pi
\]

\[
\frac{1}{2}\le k\le \frac{5}{4}
\]

Целые \(k=1\). Получаем \(x=\frac{3\pi}{2}\).

\[
\boxed{x=\pi;\ \frac{3\pi}{2};\ 2\pi}
\]
`
  },
  {
    id: 49,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`2\sin(x+\frac{\pi}{6})-4\cos x=0`,
    interval: String.raw`[-3\pi;-\frac{3\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{3}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{8\pi}{3};\ -\frac{5\pi}{3}.`,
    explanation: String.raw`**1. Раскрываем синус суммы и применяем формулу приведения.**

\[
\sin(x+\frac{\pi}{6})=\frac{\sqrt3}{2}\sin x+\frac12\cos x
\]

Подставляем:

\[
\sqrt3\sin x+\cos x-4\cos x=0
\]

**2. Приводим подобные слагаемые.**

\[
\sqrt3\sin x-3\cos x=0
\]

**3. Делим на косинус.**

Если \(\cos x=0\), то из уравнения следует \(\sin x=0\), что невозможно одновременно. Делим на \(\cos x\ne0\):

\[
\sqrt3\tan x-3=0
\]

**4. Решаем уравнение.**

\[
\tan x=\sqrt3
\]

\[
x=\frac{\pi}{3}+\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-3\pi\le x\le -\frac{3\pi}{2}
\]

Серия \(x=\frac{\pi}{3}+\pi k\):

\[
-3\pi\le \frac{\pi}{3}+\pi k\le -\frac{3\pi}{2}
\]

\[
-\frac{10}{3}\le k\le -\frac{11}{6}
\]

Целые \(k=-3,\ -2\). Получаем \(x=-\frac{8\pi}{3};\ -\frac{5\pi}{3}\).

\[
\boxed{x=-\frac{8\pi}{3};\ -\frac{5\pi}{3}}
\]
`
  },
  {
    id: 50,
    source: "Claude",
    type: "Логарифмическое",
    equation: String.raw`\frac{2\log_4^2(\cos x)+\log_4(\cos x)}{2\sin x+\sqrt3}=0`,
    interval: String.raw`[\frac{11\pi}{2};7\pi]`,
    reference: String.raw`x=2\pi k;\ x=\frac{\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=6\pi;\ \frac{19\pi}{3}.`,
    explanation: String.raw`**1. Находим область допустимых значений.**

Аргумент логарифма положителен, знаменатель не равен нулю:

\[
\cos x>0,\qquad\sin x\ne-\frac{\sqrt3}{2}
\]

**2. Приравниваем числитель к нулю.**

Обозначим \(t=\log_4(\cos x)\):

\[
2t^2+t=0
\]

\[
t(2t+1)=0
\]

\[
t_1=0,\qquad t_2=-\frac12
\]

**3. Возвращаемся к исходной переменной.**

\[
\log_4(\cos x)=0\Rightarrow\cos x=1
\]

\[
x=2\pi k
\]

\[
\log_4(\cos x)=-\frac12\Rightarrow\cos x=\frac12
\]

\[
x=\pm\frac{\pi}{3}+2\pi k
\]

**4. Проверяем знаменатель.**

При \(x=-\frac{\pi}{3}+2\pi k\) получаем \(\sin x=-\frac{\sqrt3}{2}\), знаменатель равен нулю. Эту серию исключаем.

Остаются серии:

\[
x=2\pi k,\qquad x=\frac{\pi}{3}+2\pi k
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
\frac{11\pi}{2}\le x\le 7\pi
\]

Серия \(x=2\pi k\):

\[
\frac{11\pi}{2}\le 2\pi k\le 7\pi
\]

\[
\frac{11}{4}\le k\le \frac{7}{2}
\]

Целые \(k=3\). Получаем \(x=6\pi\).

Серия \(x=\frac{\pi}{3}+2\pi k\):

\[
\frac{11\pi}{2}\le \frac{\pi}{3}+2\pi k\le 7\pi
\]

\[
\frac{31}{12}\le k\le \frac{10}{3}
\]

Целые \(k=3\). Получаем \(x=\frac{19\pi}{3}\).

\[
\boxed{x=6\pi;\ \frac{19\pi}{3}}
\]
`
  },
  {
    id: 51,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x-\cos(\pi+x)+1=0`,
    interval: String.raw`[-5\pi;-\frac{7\pi}{2}]`,
    reference: String.raw`x=\pm\frac{2\pi}{3}+2\pi k;\ x=\frac{\pi}{2}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{14\pi}{3};\ -\frac{9\pi}{2};\ -\frac{7\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\cos(\pi+x)=-\cos x
\]

Подставляем:

\[
\cos 2x+\cos x+1=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=2\cos^2x-1
\]

Получаем:

\[
2\cos^2x-1+\cos x+1=0
\]

Обозначим \(t=\cos x\), \(|t|\le1\):

\[
2t^2+t=0
\]

**3. Решаем квадратное уравнение.**

\[
D=1^2-8\cdot0=1
\]

\[
t_{1,2}=\frac{-1\pm1}{4}
\]

\[
t_1=-\frac{1}{2},\qquad t_2=0
\]

**4. Возвращаемся к исходной переменной.**

Для \(t=-\frac{1}{2}\):

\[
\cos x=-\frac12
\]

Отсюда:

\[
x=\pm\frac{2\pi}{3}+2\pi k,\quad k\in\mathbb Z
\]

Для \(t=0\):

\[
\cos x=0
\]

Отсюда:

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-5\pi\le x\le -\frac{7\pi}{2}
\]

Серия \(x=\frac{2\pi}{3}+2\pi k\):

\[
-5\pi\le \frac{2\pi}{3}+2\pi k\le -\frac{7\pi}{2}
\]

\[
-\frac{17}{6}\le k\le -\frac{25}{12}
\]

Целых значений \(k\) нет, корней в этой серии нет.

Серия \(x=-\frac{2\pi}{3}+2\pi k\):

\[
-5\pi\le -\frac{2\pi}{3}+2\pi k\le -\frac{7\pi}{2}
\]

\[
-\frac{13}{6}\le k\le -\frac{17}{12}
\]

Целые \(k=-2\). Получаем \(x=-\frac{14\pi}{3}\).

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
-5\pi\le \frac{\pi}{2}+\pi k\le -\frac{7\pi}{2}
\]

\[
-\frac{11}{2}\le k\le -4
\]

Целые \(k=-5,\ -4\). Получаем \(x=-\frac{9\pi}{2};\ -\frac{7\pi}{2}\).

\[
\boxed{x=-\frac{14\pi}{3};\ -\frac{9\pi}{2};\ -\frac{7\pi}{2}}
\]
`
  },
  {
    id: 52,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos 2x+3\sin(\pi-x)+1=0`,
    interval: String.raw`[3\pi;\frac{9\pi}{2}]`,
    reference: String.raw`x=-\frac{\pi}{6}+2\pi k;\ x=-\frac{5\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{19\pi}{6};\ \frac{23\pi}{6}.`,
    explanation: String.raw`**1. Применяем формулу приведения.**

\[
\sin(\pi-x)=\sin x
\]

Подставляем:

\[
\cos 2x+3\sin x+1=0
\]

**2. Приводим к квадратному уравнению.**

Применяем формулу двойного угла:

\[
\cos 2x=1-2\sin^2x
\]

Получаем:

\[
1-2\sin^2x+3\sin x+1=0
\]

Обозначим \(t=\sin x\), \(|t|\le1\):

\[
2t^2-3t-2=0
\]

**3. Решаем квадратное уравнение.**

\[
D=-3^2-8\cdot(-2)=25
\]

\[
t_{1,2}=\frac{3\pm5}{4}
\]

\[
t_1=-\frac{1}{2},\qquad t_2=2
\]

Корень \(t=2\) не подходит: \(|\sin x|\le1\).

**4. Возвращаемся к исходной переменной.**

Для \(t=-\frac{1}{2}\):

\[
\sin x=-\frac12
\]

Отсюда:

\[
x=-\frac{\pi}{6}+2\pi k
\]

или

\[
x=-\frac{5\pi}{6}+2\pi k
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
3\pi\le x\le \frac{9\pi}{2}
\]

Серия \(x=-\frac{\pi}{6}+2\pi k\):

\[
3\pi\le -\frac{\pi}{6}+2\pi k\le \frac{9\pi}{2}
\]

\[
\frac{19}{12}\le k\le \frac{7}{3}
\]

Целые \(k=2\). Получаем \(x=\frac{23\pi}{6}\).

Серия \(x=-\frac{5\pi}{6}+2\pi k\):

\[
3\pi\le -\frac{5\pi}{6}+2\pi k\le \frac{9\pi}{2}
\]

\[
\frac{23}{12}\le k\le \frac{8}{3}
\]

Целые \(k=2\). Получаем \(x=\frac{19\pi}{6}\).

\[
\boxed{x=\frac{19\pi}{6};\ \frac{23\pi}{6}}
\]
`
  },
  {
    id: 53,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\sqrt3\sin 2x=2\cos^2x`,
    interval: String.raw`[5\pi;\frac{13\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=\frac{\pi}{6}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{31\pi}{6};\ \frac{11\pi}{2};\ \frac{37\pi}{6};\ \frac{13\pi}{2}.`,
    explanation: String.raw`**1. Применяем формулу двойного угла.**

\[
2\sqrt3\sin x\cos x=2\cos^2x
\]
Переносим всё в одну часть и раскладываем на множители:

\[
2\cos x(\sqrt3\sin x-\cos x)=0
\]

**2. Решаем два уравнения.**

Первый случай:

\[
\cos x=0
\]

Отсюда:

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
\sqrt3\sin x=\cos x
\]
Здесь \(\cos x\ne0\). Делим на \(\sqrt3\cos x\):

\[
\tan x=\frac{1}{\sqrt3}
\]

Отсюда:

\[
x=\frac{\pi}{6}+\pi k,\quad k\in\mathbb Z
\]

**3. Отбираем корни на отрезке.**

Отрезок:

\[
5\pi\le x\le \frac{13\pi}{2}
\]

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
5\pi\le \frac{\pi}{2}+\pi k\le \frac{13\pi}{2}
\]

\[
\frac{9}{2}\le k\le 6
\]

Целые \(k=5,\ 6\). Получаем \(x=\frac{11\pi}{2};\ \frac{13\pi}{2}\).

Серия \(x=\frac{\pi}{6}+\pi k\):

\[
5\pi\le \frac{\pi}{6}+\pi k\le \frac{13\pi}{2}
\]

\[
\frac{29}{6}\le k\le \frac{19}{3}
\]

Целые \(k=5,\ 6\). Получаем \(x=\frac{31\pi}{6};\ \frac{37\pi}{6}\).

\[
\boxed{x=\frac{31\pi}{6};\ \frac{11\pi}{2};\ \frac{37\pi}{6};\ \frac{13\pi}{2}}
\]
`
  },
  {
    id: 54,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`2\sqrt3\sin(x+\frac{\pi}{3})-4\cos x=0`,
    interval: String.raw`[6\pi;\frac{15\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{6}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=\frac{37\pi}{6};\ \frac{43\pi}{6}.`,
    explanation: String.raw`**1. Раскрываем синус суммы и применяем формулу приведения.**

\[
\sin(x+\frac{\pi}{3})=\frac12\sin x+\frac{\sqrt3}{2}\cos x
\]

Подставляем:

\[
\sqrt3\sin x+3\cos x-4\cos x=0
\]

**2. Приводим подобные слагаемые.**

\[
\sqrt3\sin x-\cos x=0
\]

**3. Делим на косинус.**

Если \(\cos x=0\), то из уравнения следует \(\sin x=0\), что невозможно одновременно. Делим на \(\cos x\ne0\):

\[
\sqrt3\tan x-1=0
\]

**4. Решаем уравнение.**

\[
\tan x=\frac{1}{\sqrt3}
\]

\[
x=\frac{\pi}{6}+\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
6\pi\le x\le \frac{15\pi}{2}
\]

Серия \(x=\frac{\pi}{6}+\pi k\):

\[
6\pi\le \frac{\pi}{6}+\pi k\le \frac{15\pi}{2}
\]

\[
\frac{35}{6}\le k\le \frac{22}{3}
\]

Целые \(k=6,\ 7\). Получаем \(x=\frac{37\pi}{6};\ \frac{43\pi}{6}\).

\[
\boxed{x=\frac{37\pi}{6};\ \frac{43\pi}{6}}
\]
`
  },
  {
    id: 55,
    source: "Claude",
    type: "Показательное",
    equation: String.raw`8^x-6\cdot2^x+2^{3-x}=0`,
    interval: String.raw`[\frac34;\log_2 5]`,
    reference: String.raw`x=\frac12\ \text{или}\ x=1;\quad на отрезке:\ x=1.`,
    explanation: String.raw`**1. Выполняем замену переменной.**

Обозначим \(t=2^x,\ t>0\). Тогда:

\[
8^x=t^3,\qquad 2^{3-x}=\frac{8}{t}
\]

\[
t^3-6t+\frac{8}{t}=0
\]
Умножаем на \(t\):

\[
t^4-6t^2+8=0
\]

**2. Решаем уравнение.**

Обозначим \(y=t^2>0\):

\[
y^2-6y+8=0
\]

\[
(y-2)(y-4)=0
\]

\[
t^2=2\quad\text{или}\quad t^2=4
\]
Так как \(t^2=4^x\):

\[
4^x=2\Rightarrow x=\frac12
\]

\[
4^x=4\Rightarrow x=1
\]

**3. Отбираем корни на отрезке.**

Сравним корни с концами отрезка.

Корень \(x=\frac12\): так как \(\frac12<\frac34\), корень не принадлежит отрезку.

Корень \(x=1=\log_2 2\). Так как \(2<5\), получаем:

\[
\frac34<1<\log_2 5
\]
Корень принадлежит отрезку.
`
  },
  {
    id: 56,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`2\sin(x-\frac{\pi}{3})-2\cos(\frac{\pi}{2}+x)=0`,
    interval: String.raw`[-4\pi;-\frac{5\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{6}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{23\pi}{6};\ -\frac{17\pi}{6}.`,
    explanation: String.raw`**1. Раскрываем синус суммы и применяем формулу приведения.**

\[
\sin(x-\frac{\pi}{3})=\frac12\sin x-\frac{\sqrt3}{2}\cos x,\qquad\cos(\frac{\pi}{2}+x)=-\sin x
\]

Подставляем:

\[
\sin x-\sqrt3\cos x+2\sin x=0
\]

**2. Приводим подобные слагаемые.**

\[
3\sin x-\sqrt3\cos x=0
\]

**3. Делим на косинус.**

Если \(\cos x=0\), то из уравнения следует \(\sin x=0\), что невозможно одновременно. Делим на \(\cos x\ne0\):

\[
3\tan x-\sqrt3=0
\]

**4. Решаем уравнение.**

\[
\tan x=\frac{1}{\sqrt3}
\]

\[
x=\frac{\pi}{6}+\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-4\pi\le x\le -\frac{5\pi}{2}
\]

Серия \(x=\frac{\pi}{6}+\pi k\):

\[
-4\pi\le \frac{\pi}{6}+\pi k\le -\frac{5\pi}{2}
\]

\[
-\frac{25}{6}\le k\le -\frac{8}{3}
\]

Целые \(k=-4,\ -3\). Получаем \(x=-\frac{23\pi}{6};\ -\frac{17\pi}{6}\).

\[
\boxed{x=-\frac{23\pi}{6};\ -\frac{17\pi}{6}}
\]
`
  },
  {
    id: 57,
    source: "Claude",
    type: "Смешанное",
    equation: String.raw`\frac{3^{\cos 2x}-3^{\sqrt3\cos x-1}}{\sqrt{\sin x}}=0`,
    interval: String.raw`[-4\pi;-\frac{5\pi}{2}]`,
    reference: String.raw`x=\frac{\pi}{2}+2\pi k;\ x=\frac{\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{23\pi}{6};\ -\frac{7\pi}{2}.`,
    explanation: String.raw`**1. Находим область допустимых значений.**

Выражение под корнем должно быть положительным:

\[
\sin x>0
\]

**2. Приравниваем числитель к нулю.**

\[
\cos 2x=\sqrt3\cos x-1
\]
Применяем формулу двойного угла:

\[
2\cos^2x-1=\sqrt3\cos x-1
\]

\[
\cos x(2\cos x-\sqrt3)=0
\]

**3. Решаем два уравнения с учётом ОДЗ.**

Первый случай \(\cos x=0\):

\[
x=\frac{\pi}{2}+\pi k
\]
Условие \(\sin x>0\) выполняется при:

\[
x=\frac{\pi}{2}+2\pi k,\quad k\in\mathbb Z
\]

Второй случай \(\cos x=\frac{\sqrt3}{2}\):

\[
x=\pm\frac{\pi}{6}+2\pi k
\]
Условие \(\sin x>0\) выполняется при:

\[
x=\frac{\pi}{6}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-4\pi\le x\le -\frac{5\pi}{2}
\]

Серия \(x=\frac{\pi}{2}+2\pi k\):

\[
-4\pi\le \frac{\pi}{2}+2\pi k\le -\frac{5\pi}{2}
\]

\[
-\frac{9}{4}\le k\le -\frac{3}{2}
\]

Целые \(k=-2\). Получаем \(x=-\frac{7\pi}{2}\).

Серия \(x=\frac{\pi}{6}+2\pi k\):

\[
-4\pi\le \frac{\pi}{6}+2\pi k\le -\frac{5\pi}{2}
\]

\[
-\frac{25}{12}\le k\le -\frac{4}{3}
\]

Целые \(k=-2\). Получаем \(x=-\frac{23\pi}{6}\).

\[
\boxed{x=-\frac{23\pi}{6};\ -\frac{7\pi}{2}}
\]
`
  },
  {
    id: 58,
    source: "Claude",
    type: "Логарифмическое",
    equation: String.raw`\frac{2\log_2^2(\cos x)+3\log_2(\cos x)+1}{2\sin x-\sqrt3}=0`,
    interval: String.raw`[-\frac{3\pi}{2};0]`,
    reference: String.raw`x=\pm\frac{\pi}{4}+2\pi k;\ x=-\frac{\pi}{3}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{\pi}{3};\ -\frac{\pi}{4}.`,
    explanation: String.raw`**1. Находим область допустимых значений.**

Аргумент логарифма положителен, знаменатель не равен нулю:

\[
\cos x>0,\qquad\sin x\ne\frac{\sqrt3}{2}
\]

**2. Приравниваем числитель к нулю.**

Обозначим \(t=\log_2(\cos x)\):

\[
2t^2+3t+1=0
\]

\[
t_1=-\frac12,\qquad t_2=-1
\]

**3. Возвращаемся к исходной переменной.**

\[
\log_2(\cos x)=-\frac12\Rightarrow\cos x=\frac{\sqrt2}{2}
\]

\[
x=\pm\frac{\pi}{4}+2\pi k
\]

\[
\log_2(\cos x)=-1\Rightarrow\cos x=\frac12
\]

\[
x=\pm\frac{\pi}{3}+2\pi k
\]

**4. Проверяем знаменатель.**

При \(x=\frac{\pi}{3}+2\pi k\) получаем \(\sin x=\frac{\sqrt3}{2}\), знаменатель равен нулю. Эту серию исключаем.

У остальных серий \(\sin x\ne\frac{\sqrt3}{2}\).

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{3\pi}{2}\le x\le 0
\]

Серия \(x=\frac{\pi}{4}+2\pi k\):

\[
-\frac{3\pi}{2}\le \frac{\pi}{4}+2\pi k\le 0
\]

\[
-\frac{7}{8}\le k\le -\frac{1}{8}
\]

Целых значений \(k\) нет, корней в этой серии нет.

Серия \(x=-\frac{\pi}{4}+2\pi k\):

\[
-\frac{3\pi}{2}\le -\frac{\pi}{4}+2\pi k\le 0
\]

\[
-\frac{5}{8}\le k\le \frac{1}{8}
\]

Целые \(k=0\). Получаем \(x=-\frac{\pi}{4}\).

Серия \(x=-\frac{\pi}{3}+2\pi k\):

\[
-\frac{3\pi}{2}\le -\frac{\pi}{3}+2\pi k\le 0
\]

\[
-\frac{7}{12}\le k\le \frac{1}{6}
\]

Целые \(k=0\). Получаем \(x=-\frac{\pi}{3}\).

\[
\boxed{x=-\frac{\pi}{3};\ -\frac{\pi}{4}}
\]
`
  },
  {
    id: 59,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`\cos^2x+\sqrt3\sin x\cos x=0`,
    interval: String.raw`[-\frac{\pi}{2};\pi]`,
    reference: String.raw`x=\frac{\pi}{2}+\pi k;\ x=-\frac{\pi}{6}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{\pi}{2};\ -\frac{\pi}{6};\ \frac{\pi}{2};\ \frac{5\pi}{6}.`,
    explanation: String.raw`**1. Раскладываем на множители.**

\[
\cos x(\cos x+\sqrt3\sin x)=0
\]

**2. Решаем два уравнения.**

Первый случай:

\[
\cos x=0
\]

Отсюда:

\[
x=\frac{\pi}{2}+\pi k,\quad k\in\mathbb Z
\]

Второй случай:

\[
\sqrt3\sin x=-\cos x
\]
Здесь \(\cos x\ne0\). Делим на \(\sqrt3\cos x\):

\[
\tan x=-\frac{1}{\sqrt3}
\]

Отсюда:

\[
x=-\frac{\pi}{6}+\pi k,\quad k\in\mathbb Z
\]

**3. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{\pi}{2}\le x\le \pi
\]

Серия \(x=\frac{\pi}{2}+\pi k\):

\[
-\frac{\pi}{2}\le \frac{\pi}{2}+\pi k\le \pi
\]

\[
-1\le k\le \frac{1}{2}
\]

Целые \(k=-1,\ 0\). Получаем \(x=-\frac{\pi}{2};\ \frac{\pi}{2}\).

Серия \(x=-\frac{\pi}{6}+\pi k\):

\[
-\frac{\pi}{2}\le -\frac{\pi}{6}+\pi k\le \pi
\]

\[
-\frac{1}{3}\le k\le \frac{7}{6}
\]

Целые \(k=0,\ 1\). Получаем \(x=-\frac{\pi}{6};\ \frac{5\pi}{6}\).

\[
\boxed{x=-\frac{\pi}{2};\ -\frac{\pi}{6};\ \frac{\pi}{2};\ \frac{5\pi}{6}}
\]
`
  },
  {
    id: 60,
    source: "Claude",
    type: "Логарифмическое",
    equation: String.raw`\log_2(1+\cos 2x)=\log_2(\sqrt3\cos x)`,
    interval: String.raw`[-\pi;\frac{\pi}{2}]`,
    reference: String.raw`x=\pm\frac{\pi}{6}+2\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{\pi}{6};\ \frac{\pi}{6}.`,
    explanation: String.raw`**1. Находим область допустимых значений.**

Оба аргумента логарифмов положительны:

\[
\sqrt3\cos x>0\Rightarrow\cos x>0
\]
Тогда \(1+\cos 2x=2\cos^2x>0\) выполняется автоматически.

**2. Приравниваем аргументы.**

\[
1+\cos 2x=\sqrt3\cos x
\]
Применяем формулу двойного угла:

\[
2\cos^2x=\sqrt3\cos x
\]

\[
\cos x(2\cos x-\sqrt3)=0
\]

**3. Решаем с учётом ОДЗ.**

Корни \(\cos x=0\) не подходят, так как нужно \(\cos x>0\).

Остаётся:

\[
\cos x=\frac{\sqrt3}{2}
\]

\[
x=\pm\frac{\pi}{6}+2\pi k,\quad k\in\mathbb Z
\]

**4. Отбираем корни на отрезке.**

Отрезок:

\[
-\pi\le x\le \frac{\pi}{2}
\]

Серия \(x=\frac{\pi}{6}+2\pi k\):

\[
-\pi\le \frac{\pi}{6}+2\pi k\le \frac{\pi}{2}
\]

\[
-\frac{7}{12}\le k\le \frac{1}{6}
\]

Целые \(k=0\). Получаем \(x=\frac{\pi}{6}\).

Серия \(x=-\frac{\pi}{6}+2\pi k\):

\[
-\pi\le -\frac{\pi}{6}+2\pi k\le \frac{\pi}{2}
\]

\[
-\frac{5}{12}\le k\le \frac{1}{3}
\]

Целые \(k=0\). Получаем \(x=-\frac{\pi}{6}\).

\[
\boxed{x=-\frac{\pi}{6};\ \frac{\pi}{6}}
\]
`
  },
  {
    id: 61,
    source: "Claude",
    type: "Тригонометрическое",
    equation: String.raw`4\sin(x+\frac{\pi}{3})-4\sin(\pi+x)=0`,
    interval: String.raw`[-\frac{\pi}{2};\pi]`,
    reference: String.raw`x=-\frac{\pi}{6}+\pi k,\ k\in\mathbb Z;\quad на отрезке:\ x=-\frac{\pi}{6};\ \frac{5\pi}{6}.`,
    explanation: String.raw`**1. Раскрываем синус суммы и применяем формулу приведения.**

\[
\sin(x+\frac{\pi}{3})=\frac12\sin x+\frac{\sqrt3}{2}\cos x,\qquad\sin(\pi+x)=-\sin x
\]

Подставляем:

\[
2\sin x+2\sqrt3\cos x+4\sin x=0
\]

**2. Приводим подобные слагаемые.**

\[
6\sin x+2\sqrt3\cos x=0
\]

**3. Делим на косинус.**

Если \(\cos x=0\), то из уравнения следует \(\sin x=0\), что невозможно одновременно. Делим на \(\cos x\ne0\):

\[
3\tan x+\sqrt3=0
\]

**4. Решаем уравнение.**

\[
\tan x=-\frac{1}{\sqrt3}
\]

\[
x=-\frac{\pi}{6}+\pi k,\quad k\in\mathbb Z
\]

**5. Отбираем корни на отрезке.**

Отрезок:

\[
-\frac{\pi}{2}\le x\le \pi
\]

Серия \(x=-\frac{\pi}{6}+\pi k\):

\[
-\frac{\pi}{2}\le -\frac{\pi}{6}+\pi k\le \pi
\]

\[
-\frac{1}{3}\le k\le \frac{7}{6}
\]

Целые \(k=0,\ 1\). Получаем \(x=-\frac{\pi}{6};\ \frac{5\pi}{6}\).

\[
\boxed{x=-\frac{\pi}{6};\ \frac{5\pi}{6}}
\]
`
  }
];