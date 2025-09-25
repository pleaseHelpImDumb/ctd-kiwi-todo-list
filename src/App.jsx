import "./App.css";
import TodoList from "./features/TodoList/TodoList.jsx";
import TodoForm from "./features/TodoList/TodoForm.jsx";
import TodosViewForm from "./features/TodoList/TodosViewForm.jsx";
import { useEffect, useState, useCallback, useReducer } from "react";

import {
  reducer as todosReducer,
  actions as todoActions,
  initialState as initialTodoState,
} from "./reducers/todos.reducer";

const url = `https://api.airtable.com/v0/${import.meta.env.VITE_BASE_ID}/${import.meta.env.VITE_TABLE_NAME}`;
const token = `Bearer ${import.meta.env.VITE_PAT}`;

function App() {
  //Reducer for main list
  const [todoState, dispatch] = useReducer(todosReducer, initialTodoState);
  //Main List - Not needed with reducer
  /*
  const [todoList, setTodoList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  */

  //Sorting and Filtering
  const [sortField, setSortField] = useState("createdTime");
  const [sortDirection, setSortDirection] = useState("desc");
  const [queryString, setQueryString] = useState("");

  useEffect(() => {
    const fetchTodos = async () => {
      dispatch({ type: todoActions.fetchTodos });
      //setIsLoading(true);
      const options = { method: "GET", headers: { Authorization: token } };
      console.log(options);
      try {
        const resp = await fetch(
          encodeUrl(
            todoState.sortField,
            todoState.sortDirection,
            todoState.queryString
          ),
          options
        );
        if (!resp.ok) {
          throw new Error(resp.status);
        }
        const response = await resp.json();
        dispatch({ type: todoActions.loadTodos, records: response.records });
      } catch (error) {
        dispatch({
          type: todoActions.setLoadError,
          error: { message: error.message },
        });
        //setErrorMessage(error.message);
      } /*finally {
        setIsLoading(false);
      }*/
    };
    fetchTodos();
  }, [todoState.sortDirection, todoState.sortField, todoState.queryString]);

  const encodeUrl = useCallback(() => {
    let searchQuery = "";
    let sortQuery = `sort[0][field]=${todoState.sortField}&sort[0][direction]=${todoState.sortDirection}`;

    if (todoState.queryString) {
      searchQuery = `&filterByFormula=SEARCH("${todoState.queryString}",+title)`;
    }
    return encodeURI(`${url}?${sortQuery}${searchQuery}`);
  }, [todoState.sortField, todoState.sortDirection, todoState.queryString]);

  async function apiCall(method, bodyData) {
    const options = {
      method: method,
      headers: { Authorization: token, "Content-Type": "application/json" },
      body: JSON.stringify(bodyData),
    };

    const resp = await fetch(
      encodeUrl(
        todoState.sortField,
        todoState.sortDirection,
        todoState.queryString
      ),
      options
    );

    if (!resp.ok) {
      throw new Error(resp.status);
    }

    return await resp;
  }

  async function addTodo(newTodo) {
    const payload = {
      records: [
        { fields: { title: newTodo.title, isCompleted: newTodo.isCompleted } },
      ],
    };
    console.log(JSON.stringify(payload));

    try {
      dispatch({ type: todoActions.startRequest });
      //setIsSaving(true);
      const resp = await apiCall("POST", payload);

      const { records } = await resp.json();

      dispatch({ type: todoActions.addTodo, records: records });
    } catch (error) {
      console.log(error);
      dispatch({
        type: todoActions.setLoadError,
        error: { message: error.message },
      });
      //setErrorMessage(error.message);
    } finally {
      dispatch({ type: todoActions.endRequest });
    }
  }

  async function completeTodo(id) {
    const originalTodo = todoState.todoList.find((todo) => todo.id === id);
    const payload = {
      records: [
        {
          id: originalTodo.id,
          fields: {
            title: originalTodo.title,
            isCompleted: true,
          },
        },
      ],
    };

    try {
      dispatch({ type: todoActions.startRequest });
      const resp = await apiCall("PATCH", payload);
    } catch (error) {
      console.log(error);

      dispatch({
        type: todoActions.setLoadError,
        error: { message: `${error.message}. Reverting todo...` },
      });
      //setErrorMessage(`${error.message}. Reverting todo...`);
      dispatch({ type: todoActions.revertTodo, editedTodo: originalTodo });
      /*const revertedTodos = todoList.map((todo) => {
        if (todo.id === originalTodo.id) {
          return originalTodo;
        } else {
          return todo;
        }
      });
      setTodoList(revertedTodos);*/
    } finally {
      dispatch({ type: todoActions.endRequest });
    }
    dispatch({ type: todoActions.completeTodo, id: id });

    /*const updatedTodos = todoList.map((todo) => {
      if (todo.id === id) {
        return { ...todo, isCompleted: true };
      }
      return todo;
    });
    setTodoList(updatedTodos);*/
  }

  const updateTodo = async (editedTodo) => {
    const originalTodo = todoState.todoList.find(
      (todo) => todo.id === editedTodo.id
    );

    const payload = {
      records: [
        {
          id: editedTodo.id,
          fields: {
            title: editedTodo.title,
            isCompleted: editedTodo.isCompleted,
          },
        },
      ],
    };

    try {
      const resp = await apiCall("PATCH", payload);
    } catch (error) {
      dispatch({
        type: todoActions.setLoadError,
        error: { message: `${error.message}. Reverting todo...` },
      });
      //setErrorMessage(`${error.message}. Reverting todo...`);
      dispatch({ type: todoActions.revertTodo, editedTodo: originalTodo });
      /*const revertedTodos = todoList.map((todo) => {
        if (todo.id === originalTodo.id) {
          return originalTodo;
        } else {
          return todo;
        }
      });
      setTodoList(revertedTodos);*/
    } /*finally {
      setIsSaving(false);
    }*/

    dispatch({ type: todoActions.updateTodo, editedTodo: editedTodo });
    /*
    const updatedTodos = todoList.map((todo) => {
      if (todo.id === editedTodo.id) {
        return { ...editedTodo };
      }
      return todo;
    });
    setTodoList(updatedTodos);*/
  };

  return (
    <div>
      <div class="title-container">
        <img src="/public/testIcon.png" width="100px" alt="Title Logo" />
        <h1>Todo List</h1>
      </div>
      <TodoForm onAddTodo={addTodo} isSaving={todoState.isSaving} />
      <TodoList
        todoList={todoState.todoList}
        isLoading={todoState.isLoading}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
      />
      {todoState.errorMessage && (
        <div id="error">
          <hr />
          <img
            src="/src/assets/error-icon.png"
            width="50px"
            height="50px"
            alt="Error"
          />
          <p>{todoState.errorMessage}</p>
          <button onClick={() => dispatch({ type: todoActions.completeError })}>
            Dismiss
          </button>
        </div>
      )}
      <hr />
      <TodosViewForm
        sortDirection={todoState.sortDirection}
        setSortDirection={(d) =>
          dispatch({
            type: todoActions.setSortDirection,
            string: d,
          })
        }
        sortField={todoState.sortField}
        setSortField={(f) =>
          dispatch({ type: todoActions.setSortField, string: f })
        }
        queryString={todoState.queryString}
        setQueryString={(v) =>
          dispatch({ type: todoActions.setQueryString, string: v })
        }
      />
    </div>
  );
}

export default App;
