import HeaderComponent from './view/header-component.js';
import FormAddTaskComponent from './view/form-add-task-component.js';
import TaskBoardComponent from './view/task-board-component.js';
import TasksListComponent from './view/tasks-list-component.js';
import TaskComponent from './view/task-component.js';
import {render, RenderPosition} from './framework/render.js';

const pageContainer = document.querySelector('.page');
const mainContainer = document.querySelector('.page__content');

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
    
    const columnTypes = ['backlog', 'in-progress', 'done', 'trash'];

    for (let i = 0; i < 4; i++) {
        const tasksListComponent = new TasksListComponent(columnTypes[i], 'Список задач');
        render(tasksListComponent, boardContainer);

        const tasksContainer = tasksListComponent.getElement().querySelector('.task-list');

        for (let j = 0; j < 4; j++) {
            render(new TaskComponent(`Задача ${j + 1}`), tasksContainer, RenderPosition.BEFOREEND);
        }
    }
}