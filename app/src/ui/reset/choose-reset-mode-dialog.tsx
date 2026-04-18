import * as React from 'react'
import { Dialog, DialogContent, DialogFooter } from '../dialog'
import { Repository } from '../../models/repository'
import { Dispatcher } from '../dispatcher'
import { Row } from '../lib/row'
import { OkCancelButtonGroup } from '../dialog/ok-cancel-button-group'
import { Commit } from '../../models/commit'
import { GitResetMode } from '../../lib/git/reset'
import { RadioGroup } from '../lib/radio-group'

interface IChooseResetModeDialogProps {
  readonly dispatcher: Dispatcher
  readonly repository: Repository
  readonly commit: Commit
  readonly onDismissed: () => void
}

interface IChooseResetModeDialogState {
  readonly selectedMode: GitResetMode
  readonly isLoading: boolean
}

/**
 * Dialog that lets the user choose between soft, mixed, and hard reset modes
 * when resetting to a previous commit.
 */
export class ChooseResetModeDialog extends React.Component<
  IChooseResetModeDialogProps,
  IChooseResetModeDialogState
> {
  public constructor(props: IChooseResetModeDialogProps) {
    super(props)
    this.state = {
      selectedMode: GitResetMode.Mixed,
      isLoading: false,
    }
  }

  public render() {
    const title = __DARWIN__ ? 'Reset to Commit' : 'Reset to commit'
    const shortSha = this.props.commit.shortSha

    return (
      <Dialog
        id="choose-reset-mode"
        title={title}
        loading={this.state.isLoading}
        disabled={this.state.isLoading}
        onSubmit={this.onSubmit}
        onDismissed={this.props.onDismissed}
        role="dialog"
        ariaDescribedBy="reset-mode-description"
      >
        <DialogContent>
          <Row id="reset-mode-description">
            Choose how to reset to commit <strong>{shortSha}</strong>:
          </Row>
          <Row>
            <RadioGroup<GitResetMode>
              selectedKey={this.state.selectedMode}
              radioButtonKeys={[
                GitResetMode.Mixed,
                GitResetMode.Soft,
                GitResetMode.Hard,
              ]}
              onSelectionChanged={this.onModeChanged}
              renderRadioButtonLabelContents={this.renderModeLabel}
            />
          </Row>
        </DialogContent>
        <DialogFooter>
          <OkCancelButtonGroup
            destructive={this.state.selectedMode === GitResetMode.Hard}
            okButtonText={__DARWIN__ ? 'Reset to Commit' : 'Reset to commit'}
          />
        </DialogFooter>
      </Dialog>
    )
  }

  private renderModeLabel = (mode: GitResetMode): string => {
    switch (mode) {
      case GitResetMode.Soft:
        return 'Soft — keep all changes staged'
      case GitResetMode.Mixed:
        return 'Mixed — keep all changes but unstage them'
      case GitResetMode.Hard:
        return 'Hard — discard all changes'
    }
  }

  private onModeChanged = (mode: GitResetMode) => {
    this.setState({ selectedMode: mode })
  }

  private onSubmit = async () => {
    const { dispatcher, repository, commit, onDismissed } = this.props
    this.setState({ isLoading: true })

    try {
      await dispatcher.resetToCommit(
        repository,
        commit,
        true,
        this.state.selectedMode
      )
    } finally {
      this.setState({ isLoading: false })
    }

    onDismissed()
  }
}
