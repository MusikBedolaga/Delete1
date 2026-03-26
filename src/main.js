import HeaderComponent from './view/header-component.js';
import FormAddTaskComponent from './view/form-add-task-component.js';
import TasksBoardPresenter from './presenter/tasks-board-presenter.js';
import {render, RenderPosition} from './framework/render.js';
import TasksModel from './model/tasks-model.js';

const pageContainer = document.querySelector('.page');
const mainContainer = document.querySelector('.page__content');
const tasksBoardPresenter = new TasksBoardPresenter({
    boardContainer: mainContainer,
    tasksModel: new TasksModel()
});
const formAddTaskComponent = new FormAddTaskComponent({
    onClick: handleNewTaskButtonClick
});

function handleNewTaskButtonClick() {
    tasksBoardPresenter.createTask();
}

if (!pageContainer) {
    console.error('Не найден элемент с классом .page');
} else {
    render(new HeaderComponent(), pageContainer, RenderPosition.AFTERBEGIN);
}

if (!mainContainer) {
    console.error('Не найден элемент с классом .page__content');
} else {
    render(formAddTaskComponent, mainContainer);
    tasksBoardPresenter.init();
}