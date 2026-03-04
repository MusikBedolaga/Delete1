import HeaderComponent from './view/header-component.js';
import FormAddTaskComponent from './view/form-add-task-component.js';
import TaskBoardComponent from './view/task-board-component.js';
import TasksListComponent from './view/tasks-list-component.js';
import TaskComponent from './view/task-component.js';
import {render, RenderPosition} from './framework/render.js';

const COLUMNS = [
    { 
        type: 'backlog', 
        title: 'Бэклог', 
        tasks: ['Выучить JS', 'Выучить React', 'Сделать домашку'] 
    },
    { 
        type: 'in-progress', 
        title: 'В процессе', 
        tasks: ['Выпить смузи', 'Попить воды'] 
    },
    { 
        type: 'done', 
        title: 'Готово', 
        tasks: ['Позвонить маме', 'Погладить кота'] 
    },
    { 
        type: 'trash', 
        title: 'Корзина', 
        tasks: ['Сходить погулять', 'Прочитать Войну и Мир'] 
    }
];

const pageContainer = document.querySelector('.page');
// ИСПРАВЛЕНО: было .page_content, а нужно .page__content (два подчеркивания)
const mainContainer = document.querySelector('.page__content');

// Проверка на случай, если контейнеры не найдены
if (!pageContainer) {
    console.error('Не найден элемент с классом .page');
} else {
    render(new HeaderComponent(), pageContainer, RenderPosition.AFTERBEGIN);
}

if (!mainContainer) {
    console.error('Не найден элемент с классом .page__content');
} else {
    render(new FormAddTaskComponent(), mainContainer);
    
    const taskBoardComponent = new TaskBoardComponent();
    render(taskBoardComponent, mainContainer);
    
    const boardContainer = taskBoardComponent.getElement();
    
    COLUMNS.forEach(column => {
        const tasksListComponent = new TasksListComponent(column.type, column.title);
        render(tasksListComponent, boardContainer);
        
        const tasksContainer = tasksListComponent.getElement().querySelector('.task-list');
        
        column.tasks.forEach(taskText => {
            const taskComponent = new TaskComponent(taskText);
            render(taskComponent, tasksContainer);
        });
    });
}