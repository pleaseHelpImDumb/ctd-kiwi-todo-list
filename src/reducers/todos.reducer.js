const initialState = {
  todoList: [],
  isLoading: false,
  isSaving: false,
  errorMessage: "",

  sortField: "createdTime",
  sortDirection: "desc",
  queryString: "",
};

const actions = {
  fetchTodos: "fetchTodos",
  loadTodos: "loadTodos",
  setLoadError: "setLoadError",
  startRequest: "startRequest",
  addTodo: "addTodo",
  endRequest: "endRequest",
  updateTodo: "updateTodo",
  completeTodo: "completeTodo",
  revertTodo: "revertTodo",
  clearError: "clearError",

  setSortField: "setSortField",
  setSortDirection: "setSortDirection",
  setQueryString: "setQueryString",
};

function reducer(state = initialState, action) {
  switch (action.type) {
    case actions.fetchTodos:
      return {
        ...state,
        isLoading: true,
      };
    case actions.loadTodos:
      return {
        ...state,
        isLoading: false,
        todoList: action.records.map((record) => {
          const todo = {
            id: record.id,
            title: record.title,
            ...record.fields,
          };
          if (!todo.isCompleted) {
            todo.isCompleted = false;
          }
          return todo;
        }),
      };
    case actions.setLoadError:
      return {
        ...state,
        errorMessage: action.error.message,
        isLoading: false,
      };
    case actions.startRequest:
      return {
        ...state,
        isSaving: true,
      };
    case actions.addTodo:
      const savedTodo = {
        id: action.records[0].id,
        ...action.records[0].fields,
      };
      if (!action.records[0].fields.isCompleted) {
        savedTodo.isCompleted = false;
      }
      return {
        ...state,
        isSaving: false,
        todoList: [...state.todoList, savedTodo],
      };
    case actions.endRequest:
      return {
        ...state,
        isLoading: false,
        isSaving: false,
      };
    case actions.revertTodo:
    case actions.updateTodo:
      //const originalTodo = todoList.find((todo) => todo.id === action.editedTodo.id);
      const updatedTodos = state.todoList.map((todo) => {
        if (todo.id === action.editedTodo.id) {
          return { ...action.editedTodo };
        }
        return todo;
      });
      const updatedState = { ...state, todoList: updatedTodos };
      if (action.error) {
        updatedState.errorMessage = action.error.message;
      }
      return {
        ...updatedState,
      };
    case actions.completeTodo:
      const completedTodos = state.todoList.map((todo) => {
        if (todo.id === action.id) {
          return { ...todo, isCompleted: true };
        }
        return todo;
      });
      return {
        ...state,
        todoList: completedTodos,
      };
    /* Fall-through above 
    case actions.revertTodo:
      const revertedTodos = state.todoList.map((todo) => {
        if (todo.id === action.editedTodo.id) {
          return action.editedTodo;
        } else {
          return todo;
        }
      });
      return {
        ...state,
        todoList: revertedTodos,
      };*/
    case actions.completeError:
      return {
        ...state,
        errorMessage: "",
      };
    case actions.setSortField:
      return {
        ...state,
        sortField: action.string,
      };
    case actions.setSortDirection:
      return {
        ...state,
        sortDirection: action.string,
      };
    case actions.setQueryString:
      return {
        ...state,
        queryString: action.string,
      };
  }
}

export { reducer, initialState, actions };
