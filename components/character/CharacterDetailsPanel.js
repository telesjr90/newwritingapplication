'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.CharacterDetailsPanel = void 0;
const React = require('react');
const { Component } = React;
const { Save } = require('lucide-react');

class CharacterDetailsPanel extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isEditing: false,
      character: props.character,
    };
  }

  handleSave = () => {
    this.setState({ isEditing: false });
    if (this.props.onSave) {
      this.props.onSave(this.state.character);
    }
  };

  handleEdit = () => {
    this.setState({ isEditing: true });
  };

  handleChange = (field, value) => {
    this.setState(prevState => ({
      character: {
        ...prevState.character,
        [field]: value,
      },
    }));
  };

  render() {
    const { isEditing, character } = this.state;

    return (
      <div className="character-details-panel">
        <div className="panel-header">
          <h2>{character.name}</h2>
          {isEditing ? (
            <button onClick={this.handleSave}>
              <Save size={20} />
              Save
            </button>
          ) : (
            <button onClick={this.handleEdit}>Edit</button>
          )}
        </div>
        <div className="panel-content">
          {/* Character details form */}
          {isEditing ? (
            <form>
              <input
                type="text"
                value={character.name}
                onChange={e => this.handleChange('name', e.target.value)}
              />
              <textarea
                value={character.description}
                onChange={e => this.handleChange('description', e.target.value)}
              />
            </form>
          ) : (
            <div>
              <p>{character.description}</p>
            </div>
          )}
        </div>
      </div>
    );
  }
}

module.exports = CharacterDetailsPanel;
