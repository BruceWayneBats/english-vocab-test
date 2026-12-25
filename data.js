/* Словарь для теста. Два источника:
   1) Полякова Т. Ю. «Английский язык для инженеров» (2007) — стр. 16–18 и 44–46;
   2) «Методическое пособие 9–11» — стр. 34, 43, 52, 63, 69.

   Формат строки: [слово, перевод, пример, краткий перевод для теста, отвлекающие для вставки]
   Перевод может быть списком значений: [[слово в примере, перевод, пример, отвлекающие], ...]
   В примере ___ — пропуск; ___{форма} — пропуск с указанием формы, которая стоит в предложении.
   Отвлекающие — слова, которые не подходят к этому предложению, но выглядят правдоподобно;
   из списка движок каждый раз берёт три случайных. */
(function (root) {
  'use strict';

  root.VOCAB_SECTIONS = [
    {
      id: 'p1', source: 'Полякова', title: 'Полякова · стр. 16–18', theme: 'Образование',
      items: [
        ['education', 'образование', 'He got a good ___ at Oxford.', null, ['language', 'generation', 'term', 'subject', 'state', 'shop']],
        ['language', 'язык', 'What ___ does this man speak?', null, ['education', 'knowledge', 'behaviour', 'generation', 'term', 'shop']],
        ['to introduce', 'вводить', 'The teacher ___{introduced} a new grammar rule at the lesson.', null, ['to attend', 'to last', 'to return', 'to graduate (from)', 'to find out', 'to think (thought)']],
        ['shop', 'цех, мастерская', 'There are many ___{shops} at this factory.', null, ['state', 'term', 'generation', 'subject', 'education', 'language']],
        ['state', 'государство', 'Railways in Russia belong to the ___.', null, ['term', 'course', 'subject', 'generation', 'field', 'education']],
        ['primary', [
          ['начальный', 'There was only a ___ school in the village.'],
          ['основной, первостепенный', 'This question is of ___ importance.']
        ]],
        ['nevertheless', 'все же, тем не менее', 'She was very tired, ___ she continued working.'],
        ['entrance', [
          ['поступление', '___{Entrance} to the institute is by examination only.', ['subject', 'term', 'generation', 'state', 'shop', 'language']],
          ['вход', 'There were many people at the ___ to the theatre.', ['term', 'course', 'generation', 'state', 'shop', 'language']]
        ]],
        ['to enter', [
          ['поступать', 'He ___{entered} the institute last year.', ['to return', 'to receive', 'to last', 'to produce', 'to think (thought)', 'to take an examination']],
          ['входить', 'The students ___{entered} the classroom.', ['to return', 'to last', 'to produce', 'to aim', 'to find out', 'to consist (of)']]
        ]],
        ['age', [
          ['возраст', 'I have a brother of your ___.', ['term', 'course', 'subject', 'generation', 'state', 'shop']],
          ['век', 'We live in the atomic ___.', ['course', 'subject', 'side', 'generation', 'shop', 'language']]
        ]],
        ['subject', 'предмет', "That's an interesting ___ of conversation.", null, ['term', 'side', 'wish', 'generation', 'state', 'shop']],
        ['higher education', 'высшее образование', "His parents don't have a ___.", null, ['term', 'course', 'generation', 'subject', 'shop', 'language']],
        ['secondary education', 'среднее образование', 'After she got her ___ she started working as a secretary.', null, ['term', 'generation', 'subject', 'shop', 'behaviour', 'field']],
        ['to attend', 'посещать', 'All children of the village ___{attend} school.', null, ['to return', 'to receive', 'to last', 'to produce', 'to introduce', 'to find out']],
        ['after', 'после', '___{After} school the boys played tennis.'],
        ['to leave (left)', 'оставить, уехать', 'They ___{leave} Moscow in summer.', null, ['to return', 'to receive', 'to attend', 'to last', 'to produce', 'to think (thought)']],
        ['to pass an examination', 'сдать экзамен', 'The pupils of the 10th form ___{passed} all their examinations well.', null, ['to fail (in) an examination', 'to receive', 'to last', 'to take place (took, taken)', 'to think (thought)', 'to consist (of)']],
        ['to receive', 'получать', 'Did you ___{receive} a letter from your friend last week?', null, ['to attend', 'to last', 'to take place (took, taken)', 'to enter', 'to aim', 'to find out']],
        ['to fail (in) an examination', 'не выдержать экзамен', "He isn't very good at physics, he may ___ in his examination.", null, ['to pass an examination', 'to take an examination', 'to attend', 'to last', 'to think (thought)', 'to consist (of)']],
        ['to take an examination', 'держать экзамен', 'Our students will ___{take} their examinations in January.', null, ['to receive', 'to last', 'to take place (took, taken)', 'to enter', 'to find out', 'to decide']],
        ['term', 'семестр', 'The first ___ at the institute lasts four months.', null, ['field', 'generation', 'state', 'shop', 'language', 'knowledge']],
        ['almost', 'почти', 'She has ___ finished her homework.'],
        ['aim', [
          ['aim', 'цель', 'The ___ of the new methods was to improve the quality of teaching.', ['term', 'side', 'state', 'shop', 'language', 'knowledge']],
          ['to aim', 'стремиться', 'My brother ___{aims} to become a doctor.', ['to receive', 'to attend', 'to last', 'to keep (kept)', 'to find out', 'to consist (of)']]
        ]],
        ['broad', 'широкий', 'This river is 30 metres ___.'],
        ['generation', 'поколение', 'Several ___{generations} of their family were musicians.', null, ['term', 'course', 'subject', 'state', 'shop', 'language']],
        ['course', 'курс', 'Next term they will have a ___ of lectures in construction mechanics.', null, ['subject', 'generation', 'state', 'shop', 'language', 'knowledge']],
        ['foreign', 'иностранный', 'All pupils study a ___ language at school.'],
        ['to take place (took, taken)', 'происходить, случаться', 'The meeting ___{took place} after the lectures.', null, ['to last', 'to receive', 'to attend', 'to think (thought)', 'to consist (of)', 'to pass an examination']],
        ['to equip', 'оборудовать, оснащать', 'They will ___ the laboratories with new apparatus.', null, ['to receive', 'to attend', 'to last', 'to take place (took, taken)', 'to find out', 'to think (thought)']],
        ['latest', 'новейший, последний', 'Which is the ___ book by this writer?'],
        ['to require', [
          ['требовать', 'The situation ___{requires} my presence.', ['to return', 'to last', 'to aim', 'to find out', 'to think (thought)', 'to consist (of)']],
          ['нуждаться', 'They ___{require} our help.', ['to last', 'to enter', 'to aim', 'to decide', 'to consist (of)', 'to keep (kept)']]
        ]],
        ['during', 'в течение, во время', 'We speak English ___ the lesson.'],
        ['usually', 'обычно', 'What do you ___ do on Sunday?'],
        ['to last', 'продолжаться, длиться', 'The lesson at school ___{lasts} 45 minutes.', null, ['to take place (took, taken)', 'to attend', 'to return', 'to find out', 'to think (thought)', 'to decide']],
        ['graduation', 'окончание высшего учебного заведения', 'After ___ some of the students will work at automobile plants.', null, ['subject', 'generation', 'state', 'shop', 'language', 'knowledge']],
        ['to graduate (from)', 'окончить высшее учебное заведение', 'My friend ___{graduated} from the institute last year.', null, ['to leave (left)', 'to attend', 'to last', 'to enter', 'to think (thought)', 'to consist (of)']],
        ['to return', 'возвращаться', 'Yesterday he ___{returned} home late.', null, ['to attend', 'to last', 'to take place (took, taken)', 'to find out', 'to decide', 'to keep (kept)']],
        ['field', [
          ['поле', 'There were a lot of flowers in the ___{fields}.', ['term', 'course', 'subject', 'generation', 'state', 'shop']],
          ['область, сфера деятельности', 'This man works in the ___ of mathematics.', ['term', 'subject', 'side', 'generation', 'state', 'shop']]
        ]],
        ['former', 'прежний, предшествующий', 'She often wrote letters to her ___ teacher.'],
        ['between', 'между', 'Our house is ___ the hotel and the hospital.'],
        ['to realize', [
          ['понимать, осознавать', "She didn't ___ her mistake.", ['to last', 'to aim', 'to think (thought)', 'to decide', 'to consist (of)', 'to keep (kept)']],
          ['осуществлять', "Peter's friends helped him to ___ his plans.", ['to last', 'to receive', 'to aim', 'to find out', 'to think (thought)', 'to consist (of)']]
        ]],
        ['to complete', 'заканчивать, завершать', 'When will they ___ the construction of the road?', null, ['to last', 'to return', 'to enter', 'to find out', 'to think (thought)', 'to consist (of)']],
        ['common', 'общий', 'They were good friends because they had ___ interests and hobbies.'],
        ['kind', 'род, сорт, вид', 'There are different ___{kinds} of books in our library.', null, ['term', 'subject', 'generation', 'state', 'shop', 'language']],
        ['wish', 'желание', 'We have no ___ to go to this concert.', null, ['term', 'kind', 'field', 'generation', 'state', 'shop']],
        ['towards', [
          ['к, по отношению к', 'The group felt friendly ___ the new student.'],
          ['по направлению к', 'First they were moving ___ the north but then changed direction.']
        ]],
        ['important', 'важный']
      ]
    },
    {
      id: 'p2', source: 'Полякова', title: 'Полякова · стр. 44–46', theme: '',
      items: [
        ['as long as', 'пока; до тех пор пока', 'You may have this book ___ you want it.'],
        ['to teach (taught)', 'преподавать, обучать, учить', 'This young woman ___{teaches} mathematics at our Institute.', null, ['to find (found)', 'to think (thought)', 'to throw (threw, thrown)', 'to decide', 'to last', 'to aim']],
        ['essential', 'существенный, важный, необходимый', 'At every lecture students learn some ___ facts from different fields of science.'],
        ['to show (showed, shown)', 'показывать', 'She ___{showed} me her pictures.', null, ['to think (thought)', 'to decide', 'to build (built)', 'to consist (of)', 'to last', 'to pay (paid) attention (to)']],
        ['so that', 'чтобы; для того чтобы', 'Take the book home ___ you can read it in the evening.'],
        ['to find (found)', 'находить', "She couldn't ___ her book.", null, ['to find out', 'to decide', 'to think (thought)', 'to consist (of)', 'to last', 'to take an examination']],
        ['to find out', 'выяснять, обнаруживать', 'Please ___{find out} when the train leaves.', null, ['to find (found)', 'to think (thought)', 'to keep (kept)', 'to consist (of)', 'to last', 'to aim']],
        ['other', 'другой', 'She bought some interesting books, pictures and many ___ things for her little children.'],
        ['early', 'рано', 'Come as ___ as possible.'],
        ['to think (thought)', 'думать', 'First ___ and then speak.', null, ['to keep (kept)', 'to consist (of)', 'to last', 'to enter', 'to aim', 'to graduate (from)']],
        ['invention', 'изобретение', 'Television is one of the greatest ___{inventions} of the twentieth century.', null, ['knowledge', 'behaviour', 'generation', 'term', 'shop', 'language']],
        ['necessary', 'необходимый, нужный', 'The secretary will give you all the ___ information.'],
        ['quite', 'вполне, совсем, совершенно', "It is ___ dark at five o'clock in winter."],
        ['to use', 'пользоваться, применять', "If you don't know some of the words, you may ___ a dictionary.", null, ['to find out', 'to think (thought)', 'to decide', 'to consist (of)', 'to last', 'to take an examination']],
        ['possible', 'возможный', 'It is ___ to go there by Metro.'],
        ['knowledge', 'знание, знания', 'His ___ of English is very good.', null, ['behaviour', 'generation', 'wish', 'term', 'shop', 'state']],
        ['to grow (grew, grown)', [
          ['расти, выращивать', 'Many beautiful flowers ___ in our garden.', ['to find (found)', 'to think (thought)', 'to decide', 'to consist (of)', 'to last', 'to aim']],
          ['становиться', 'The music ___{grew} louder.', ['to find (found)', 'to think (thought)', 'to decide', 'to consist (of)', 'to keep (kept)', 'to last']]
        ]],
        ['each', 'каждый'],
        ['therefore', 'поэтому', 'I think, ___ I exist.'],
        ['to need', 'нуждаться в чем-л.', 'I ___ two more days to finish my work.', null, ['to find out', 'to think (thought)', 'to throw (threw, thrown)', 'to consist (of)', 'to last', 'to take place (took, taken)']],
        ['only', [
          ['only', 'только', 'He came ___ yesterday.'],
          ['the only', 'единственный', 'She is ___{the only} child in the family.']
        ]],
        ['behaviour', 'поведение', 'The teacher did not like the ___ of his two pupils – they talked with each other during the lesson.', null, ['knowledge', 'generation', 'wish', 'term', 'shop', 'state']],
        ['to decide', 'решать', "I can't ___ which book to read.", null, ['to produce', 'to throw (threw, thrown)', 'to keep (kept)', 'to consist (of)', 'to last', 'to pay (paid) attention (to)']],
        ['until', [
          ['до тех пор пока (не), пока (не)', 'Wait here ___ I come.'],
          ['до', "It rained ___ four o'clock."]
        ]],
        ['according to', 'согласно, соответственно', '___{According to} the program we shall have this subject next year.'],
        ['to consist (of)', 'состоять (из)', 'Water (H2O) ___{consists} of hydrogen and oxygen.', null, ['to include', 'to require', 'to find out', 'to think (thought)', 'to decide', 'to last']],
        ['way', [
          ['путь', 'Which is the shortest ___ to the university?', ['side', 'generation', 'knowledge', 'term', 'shop', 'state']],
          ['способ', 'This is the best ___ to do it.', ['side', 'knowledge', 'generation', 'term', 'shop', 'state']],
          ['образ', "He didn't like their ___ of living.", ['knowledge', 'generation', 'behaviour', 'term', 'shop', 'state']]
        ]],
        ['even', 'даже', 'It is hot in India ___ in winter.'],
        ['to produce', 'производить', 'This factory ___{produces} apparatuses for laboratories.', null, ['to think (thought)', 'to consist (of)', 'to last', 'to aim', 'to graduate (from)', 'to attend']],
        ['hard', [
          ['твердый', 'Glass is ___{harder} than wood.'],
          ['трудный', "It's a subject that is ___ to understand."],
          ['суровый', 'He had ___ times in his childhood.'],
          ['упорно, много', 'He worked ___ at his English.']
        ]],
        ['to send (sent)', 'посылать', 'The child was ill, and his mother ___{sent} for the doctor.', null, ['to find (found)', 'to think (thought)', 'to decide', 'to consist (of)', 'to last', 'to enter']],
        ['to keep (kept)', 'держать, сохранять', 'Where do you ___ your books?', null, ['to find out', 'to think (thought)', 'to decide', 'to consist (of)', 'to last', 'to attend']],
        ['to build (built)', 'строить, создавать', 'They will ___ a new school here.', null, ['to find out', 'to think (thought)', 'to decide', 'to consist (of)', 'to last', 'to aim']],
        ['to develop', 'развивать', 'They do exercises to ___ their muscles.', null, ['to find out', 'to think (thought)', 'to decide', 'to consist (of)', 'to last', 'to attend']],
        ['side', 'сторона', 'One ___ of this box is black.', null, ['knowledge', 'behaviour', 'generation', 'term', 'shop', 'state']],
        ['as well as', 'так же как, также', 'We shall travel at night ___ by day.'],
        ['to throw (threw, thrown)', 'бросать', 'The boy ___{threw} the ball.', null, ['to find out', 'to think (thought)', 'to decide', 'to consist (of)', 'to last', 'to attend']],
        ['to pay (paid) attention (to)', 'обращать внимание на что-л., на кого-л.', 'You must ___{pay attention} to what the teacher tells you.', null, ['to think (thought)', 'to decide', 'to consist (of)', 'to last', 'to aim', 'to take place (took, taken)']],
        ['always', 'всегда', 'I ___ come to the Institute on time.'],
        ['to try', 'стараться, пытаться', "I don't think I can do it, but I'll ___."],
        ['to include', 'включать', 'The program ___{includes} many theoretical subjects.', null, ['to consist (of)', 'to think (thought)', 'to decide', 'to last', 'to aim', 'to take place (took, taken)']],
        ['to influence', 'влиять', 'George Bernard Shaw was greatly ___{influenced} by Russian literature.', null, ['to think (thought)', 'to decide', 'to consist (of)', 'to last', 'to aim', 'to take place (took, taken)']],
        ['especially', 'особенно, в особенности', 'It is very pleasant to be near the river, ___ when it is hot.'],
        ['to provide (for)', 'обеспечивать, снабжать', 'He has a large family to ___ for.', null, ['to think (thought)', 'to decide', 'to consist (of)', 'to last', 'to aim', 'to take place (took, taken)']],
        ['free', [
          ['свободный', 'I have very little ___ time.'],
          ['бесплатный', 'School education is ___ of charge in Russia.']
        ]]
      ]
    },
    {
      id: 'gb', source: 'Методическое пособие 9–11', title: 'Великобритания', theme: 'стр. 34',
      items: [
        ['island', 'остров'],
        ['to wash', 'омывать'],
        ['to separate', 'отделять'],
        ['English Channel', 'Ла-Манш (Английский канал)', null, 'Ла-Манш'],
        ['the Strait of Dover', 'Дуврский пролив (Па-де-Кале)', null, 'Дуврский пролив'],
        ['mountainous', 'гористый'],
        ['highland', 'высокогорная местность, нагорье'],
        ['lowland', 'низменность, низина, долина'],
        ['moderating', 'умеренный'],
        ['the Gulf Stream', 'Гольфстрим'],
        ['insular', 'островной'],
        ['humid', 'сырой, влажный'],
        ['mild', 'умеренный, мягкий'],
        ['discrepancy', 'несоответствие, расхождение, различие'],
        ['Scotland', 'Шотландия'],
        ['Wales', 'Уэльс'],
        ['county', 'графство'],
        ['to occupy', 'занимать'],
        ['to amount', 'достигать, доходить до, равняться'],
        ['peninsula', 'полуостров'],
        ['the Welsh', 'валлийцы'],
        ['to act on the advice of', 'действовать по совету кого-либо', null, 'действовать по совету'],
        ['legislation', 'законодательство'],
        ['Magna Charta', 'Великая хартия вольностей'],
        ['Habeas Corpus Act', 'Хабеас Корпус (английский закон 1679 г. о неприкосновенности личности)', null, 'Хабеас Корпус (закон 1679 г.)'],
        ['Bill of Rights', 'билль о правах'],
        ['Judicature Act', 'Закон о судоустройстве'],
        ['the House of Lords', 'палата лордов'],
        ['the House of Commons', 'палата общин'],
        ['a peer', 'пэр, лорд'],
        ['to elect', 'избирать'],
        ['Labour Party', 'Лейбористская партия'],
        ['Tory', 'партия Тори']
      ]
    },
    {
      id: 'london', source: 'Методическое пособие 9–11', title: 'Лондон', theme: 'стр. 43',
      items: [
        ['fortification', 'укрепленный пункт, оборонительное сооружение', null, 'оборонительное сооружение'],
        ['to spread', 'распространять, простирать, раскинуть'],
        ['outwards', 'наружу, за пределы'],
        ['as a matter of fact', 'а) фактически, на самом деле; б) в сущности, собственно говоря', null, 'фактически, на самом деле'],
        ['distinct', 'отчетливый'],
        ['entertainment', 'развлечение'],
        ['trade', 'торговля, ремесло, профессия'],
        ['stock exchange', 'фондовая биржа'],
        ['shares', 'акции'],
        ["Lloyd's", 'Ллойд (рынок страхования)'],
        ['Insurance', 'страхование'],
        ['Central Criminal Court', 'Центральный уголовный суд'],
        ['the Old Bailey', 'Олд Бейли'],
        ['Fleet Street', 'Флит Стрит'],
        ['wharf', 'верфь'],
        ['warehouse', 'склад'],
        ['Petticoat Lane market', 'рынок на улице Петтикот Лейн'],
        ['sight', 'достопримечательность, точка зрения'],
        ['Trafalgar Square', 'Трафальгарская площадь'],
        ['Regent Street', 'Риджент стрит'],
        ['Soho', 'Сохо (район Лондона)'],
        ['Piccadilly Circus', 'площадь Пикадилли'],
        ['Leicester Square', 'площадь Лестер сквер'],
        ['Shaftesbury Avenue', 'Шафтсбери авеню'],
        ['glamour', 'чары, волшебство, обаяние, очарование'],
        ['to commemorate', 'праздновать (годовщину), отмечать (событие), чтить память, служить напоминанием', null, 'праздновать, отмечать, чтить память'],
        ['whodunit', 'детективная пьеса'],
        ['BBC radio news (British Broadcasting Corporation)', 'радионовости Би-Би-Си (Британская вещательная корпорация)', null, 'радионовости Би-Би-Си'],
        ['chime', 'куранты, перезвон, бой часов'],
        ['Westminster Abbey', 'Вестминстерское аббатство'],
        ['royalty', 'королевская власть, королевское достоинство, величие', null, 'королевская власть, величие'],
        ['to bury', 'похоронить, погребать'],
        ['to stretch', 'простираться, тянуться, растягиваться']
      ]
    },
    {
      id: 'pol', source: 'Методическое пособие 9–11', title: 'Политическая система', theme: 'стр. 52',
      items: [
        ['legislative', 'законодательный'],
        ['executive', 'исполнительный'],
        ['judicial', 'судебный'],
        ['branch', 'ветвь, отрасль'],
        ['chamber', 'палата, комната, зал'],
        ['lords spiritual', 'лорды духовного звания'],
        ['the Archbishop of Canterbury', 'архиепископ Кентерберийский'],
        ['the Archbishop of York', 'архиепископ Йоркский'],
        ['life peer', 'пожизненный пэр'],
        ['leading civil servant', 'ведущий государственный служащий'],
        ['hereditary nobility', 'наследственная знать'],
        ['general election', 'всеобщие выборы'],
        ['constituency', 'избирательный округ'],
        ['bill', 'законопроект'],
        ['to reject', 'отвергать, отклонять'],
        ['to administer laws', 'применять нормы права'],
        ['to interpret', 'толковать, разъяснять'],
        ['royal assent', 'королевская санкция (одобрение монархом законопроекта, принятого обеими палатами парламента, после чего законопроект становится законом)', null, 'королевская санкция'],
        ['the Supreme Court of Judicature', 'Верховный суд Великобритании'],
        ['the High Court of Justice', '«Высокий суд» (суд первой инстанции по гражданским делам с юрисдикцией на территории всей Великобритании)', null, '«Высокий суд» (гражданские дела)'],
        ['the Court of Appeal', 'апелляционный суд'],
        ['arbitrary action', 'произвол']
      ]
    },
    {
      id: 'edu', source: 'Методическое пособие 9–11', title: 'Образование в Британии', theme: 'стр. 63',
      items: [
        ['attainment', 'достижение, квалификация'],
        ['primary education', 'начальное образование'],
        ['elementary education', 'начальное образование'],
        ['secondary education', 'среднее образование'],
        ['infant school', 'первая ступень начальной школы (для детей 5–7 лет)', null, 'первая ступень начальной школы (5–7 лет)'],
        ['junior school', 'вторая ступень начальной школы (для детей 7–11 лет)', null, 'вторая ступень начальной школы (7–11 лет)'],
        ['to embrace', 'включать, охватывать, содержать'],
        ['grammar school', 'средняя школа с гуманитарным уклоном'],
        ['technical school', 'средняя общеобразовательная школа с профессиональным уклоном', null, 'школа с профессиональным уклоном'],
        ['modern school', 'средняя современная школа (с практической направленностью)', null, 'современная школа (практическая)'],
        ['comprehensive school', 'общеобразовательная средняя школа широкого профиля, единая средняя школа', null, 'единая общеобразовательная школа'],
        ['inclination', 'склонность, предрасположенность к чему-либо', null, 'склонность, предрасположенность']
      ]
    },
    {
      id: 'trad', source: 'Методическое пособие 9–11', title: 'Культура и традиции', theme: 'стр. 69',
      items: [
        ['to own', 'обладать, владеть'],
        ['shrub', 'кустарник'],
        ['troop', 'группа людей, отряд, взвод', null, 'отряд, взвод'],
        ['Foot guards', 'гвардейская пехота'],
        ['regiment', 'полк'],
        ['Royal Horse guards', 'королевская конная гвардия'],
        ['Cavalry troops', 'разведывательная рота'],
        ['Lifeguards', 'лейб-гвардейский конный полк'],
        ['barrack', 'казарма'],
        ['lantern', 'фонарь'],
        ['warder', 'тюремный надзиратель, тюремщик; хранитель (музея); сторож', null, 'тюремный надзиратель, сторож'],
        ['to accompany', 'сопровождать'],
        ['Yeomen Warder (Beefeater)', 'йомен (бифитер) – дворцовая стража лондонского Тауэра', null, 'бифитер, стража Тауэра'],
        ['sentry', 'охранник, сторож, часовой'],
        ['weapon', 'оружие'],
        ['prominent', 'известный, выдающийся, значительный'],
        ['company of Pikemen and Musketeers', 'парадная рота копейщиков и мушкетеров'],
        ['oath', 'клятва'],
        ['Lord Chief Justice and Judges', 'лорд главный судья (судья-председатель отделения королевской скамьи Высокого суда правосудия Великобритании)', null, 'лорд главный судья'],
        ['to deliver a speech', 'делать доклад, выступать с речью', null, 'выступать с речью']
      ]
    }
  ];

  /* Группы похожих слов: из них чаще берутся отвлекающие варианты. */
  root.VOCAB_TRAPS = [
    ['education', 'higher education', 'secondary education', 'primary education', 'elementary education', 'graduation', 'to graduate (from)', 'knowledge', 'language', 'subject', 'course', 'term', 'to teach (taught)', 'to attend', 'to pass an examination', 'to take an examination', 'to fail (in) an examination', 'to enter', 'entrance', 'to leave (left)', 'to return', 'to introduce', 'attainment', 'inclination'],
    ['infant school', 'junior school', 'grammar school', 'technical school', 'modern school', 'comprehensive school', 'primary education', 'elementary education', 'secondary education'],
    ['to receive', 'to send (sent)', 'to keep (kept)', 'to throw (threw, thrown)', 'to find (found)', 'to find out', 'to use', 'to need', 'to require', 'to provide (for)', 'to pay (paid) attention (to)', 'to show (showed, shown)', 'to take place (took, taken)', 'to last', 'to occupy', 'to amount', 'to spread', 'to stretch', 'to wash', 'to separate', 'to bury', 'to commemorate', 'to own', 'to accompany', 'to deliver a speech', 'to act on the advice of'],
    ['to build (built)', 'to produce', 'to develop', 'to complete', 'to equip', 'to include', 'to consist (of)', 'to embrace', 'to influence', 'to realize', 'to decide', 'to think (thought)', 'to try', 'to grow (grew, grown)', 'to interpret', 'to reject', 'to elect', 'to administer laws'],
    ['primary', 'former', 'common', 'other', 'each', 'only', 'latest', 'early', 'important', 'essential', 'necessary', 'possible', 'free', 'hard', 'broad', 'foreign', 'distinct', 'prominent', 'mild', 'humid', 'moderating', 'mountainous', 'insular', 'arbitrary action', 'legislative', 'executive', 'judicial'],
    ['as long as', 'until', 'so that', 'as well as', 'according to', 'during', 'after', 'between', 'towards', 'therefore', 'nevertheless', 'even', 'almost', 'quite', 'especially', 'always', 'usually', 'outwards', 'as a matter of fact'],
    ['way', 'side', 'field', 'aim', 'kind', 'age', 'shop', 'state', 'generation', 'invention', 'behaviour', 'wish', 'trade', 'branch', 'chamber', 'sight', 'glamour', 'entertainment', 'whodunit', 'chime', 'royalty', 'legislation', 'Insurance', 'shares', 'discrepancy', 'weapon', 'oath', 'lantern', 'shrub', 'barrack', 'county', 'peninsula', 'island', 'fortification', 'warehouse', 'wharf', 'stock exchange', 'highland', 'lowland'],
    ['legislative', 'executive', 'judicial', 'branch', 'chamber', 'bill', 'to reject', 'to interpret', 'to administer laws', 'royal assent', 'general election', 'constituency', 'to elect', 'a peer', 'life peer', 'lords spiritual', 'hereditary nobility', 'leading civil servant', 'the House of Lords', 'the House of Commons', 'the High Court of Justice', 'the Supreme Court of Judicature', 'the Court of Appeal', 'arbitrary action', 'Central Criminal Court', 'the Old Bailey', 'legislation', 'Bill of Rights', 'Habeas Corpus Act', 'Judicature Act', 'Magna Charta', 'Labour Party', 'Tory', 'Lord Chief Justice and Judges'],
    ['island', 'insular', 'peninsula', 'highland', 'lowland', 'mountainous', 'county', 'to wash', 'to separate', 'to spread', 'outwards', 'to stretch', 'to occupy', 'to amount', 'English Channel', 'the Strait of Dover', 'the Gulf Stream', 'Scotland', 'Wales', 'the Welsh', 'mild', 'humid', 'moderating', 'discrepancy'],
    ['fortification', 'to spread', 'outwards', 'distinct', 'entertainment', 'trade', 'stock exchange', 'shares', "Lloyd's", 'Insurance', 'Central Criminal Court', 'the Old Bailey', 'Fleet Street', 'wharf', 'warehouse', 'Petticoat Lane market', 'sight', 'Trafalgar Square', 'Regent Street', 'Soho', 'Piccadilly Circus', 'Leicester Square', 'Shaftesbury Avenue', 'glamour', 'to commemorate', 'whodunit', 'BBC radio news (British Broadcasting Corporation)', 'chime', 'Westminster Abbey', 'royalty', 'to bury', 'to stretch'],
    ['to own', 'shrub', 'troop', 'Foot guards', 'regiment', 'Royal Horse guards', 'Cavalry troops', 'Lifeguards', 'barrack', 'lantern', 'warder', 'to accompany', 'Yeomen Warder (Beefeater)', 'sentry', 'weapon', 'prominent', 'company of Pikemen and Musketeers', 'oath', 'Lord Chief Justice and Judges', 'to deliver a speech']
  ];
})(typeof window !== 'undefined' ? window : globalThis);
