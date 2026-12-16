package org.tracy.todoapi;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
public class TeamController {

    private final TeamRepository teamRepository;
    private final List<Team> teams;

    // PostgreSQL: Load saved teams when the app starts.
    public TeamController(TeamRepository teamRepository) {
        this.teamRepository = teamRepository;
        this.teams = new CopyOnWriteArrayList<>(teamRepository.findAll());
    }

    @GetMapping("/players")
    public Player[] getPlayers() {
        Player[] players = Players.load().clone();
        Arrays.sort(players);
        return players;
    }

    @GetMapping("/teams")
    public List<Team> getTeams() {
        return teams.stream().sorted().toList();
    }

    @PostMapping("/teams")
    public Team createTeam(@RequestParam("teamName") String teamName,
                           @RequestParam("coachName") String coachName) {
        // PostgreSQL: Save the team before adding it to the in-memory list.
        Team savedTeam = teamRepository.save(new Team(teamName, coachName));
        teams.add(savedTeam);
        return savedTeam;
    }

    @GetMapping("/teams/by-name")
    public Team chooseTeam(@RequestParam("teamName") String teamName) {
        return findTeamByName(teamName);
    }

    private Team findTeamByName(String teamName) {
        for (Team currentTeam : teams) {
            if (currentTeam.getTeamName().equals(teamName)) {
                return currentTeam;
            }
        }

        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Team not found");
    }

    @PostMapping("/teams/players")
    public synchronized Team addPlayerToTeam(
            @RequestParam("teamName") String teamName,
            @RequestParam("firstName") String firstName,
            @RequestParam("lastName") String lastName) {

        Team cachedTeam = findTeamByName(teamName);
        Team team = loadTeamForUpdate(cachedTeam);
//        Team team = findTeamByName(teamName);
        Player selectedPlayer = findPlayerByName(firstName, lastName);

        for (Team currentTeam : teams) {
            for (Player assignedPlayer : currentTeam.getPlayers()) {
                if (hasName(assignedPlayer, firstName, lastName)) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Player is already assigned to a team");
                }
            }
        }

        if (team.getPlayers().size() >= 11) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "A team cannot exceed 11 players");
        }

        team.addSelectedPlayer(selectedPlayer);
        return saveRoster(cachedTeam, team);
//        return team;
    }

    private Player findPlayerByName(String firstName, String lastName) {
        Player match = null;

        for (Player player : Players.load()) {
            if (hasName(player, firstName, lastName)) {
                if (match != null) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Multiple players have that name");
                }
                match = player;
            }
        }

        if (match == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found");
        }

        return match;
    }

    private boolean hasName(Player player, String firstName, String lastName) {
        return player.getFirstName().equalsIgnoreCase(firstName)
                && player.getLastName().equalsIgnoreCase(lastName);
    }

    @DeleteMapping("/teams/players")
    public synchronized Team removePlayerFromTeam(
            @RequestParam("teamName") String teamName,
            @RequestParam("firstName") String firstName,
            @RequestParam("lastName") String lastName) {

        Team cachedTeam = findTeamByName(teamName);
        Team team = loadTeamForUpdate(cachedTeam);
//        Team team = findTeamByName(teamName);

        Player playerToRemove = team.getPlayers().stream()
                .filter(player -> hasName(player, firstName, lastName))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Player not found on this team"));

        team.removeSelectedPlayer(playerToRemove);
        return saveRoster(cachedTeam, team);
//        return team;
    }

    @GetMapping("/teams/height-report")
    public Map<String, List<Player>> getHeightReport(
            @RequestParam("teamName") String teamName) {

        Team team = findTeamByName(teamName);

        Map<String, List<Player>> groups = new LinkedHashMap<>();
        groups.put("under35", new ArrayList<>());
        groups.put("35-40", new ArrayList<>());
        groups.put("41-46", new ArrayList<>());
        groups.put("47+", new ArrayList<>());

        for (Player player : team.getPlayers()) {
            int height = player.getHeightInInches();

            if (height < 35) {
                groups.get("under35").add(player);
            } else if (height <= 40) {
                groups.get("35-40").add(player);
            } else if (height <= 46) {
                groups.get("41-46").add(player);
            } else {
                groups.get("47+").add(player);
            }
        }

        return groups;
    }

    @GetMapping("/teams/balance-report")
    public List<Map<String, Object>> getBalanceReport() {
        List<Map<String, Object>> report = new ArrayList<>();

        for (Team team : teams) {
            int experienced = 0;
            int inexperienced = 0;

            for (Player player : team.getPlayers()) {
                if (player.isPreviousExperience()) {
                    experienced++;
                } else {
                    inexperienced++;
                }
            }

            report.add(Map.of(
                    "teamName", team.getTeamName(),
                    "experienced", experienced,
                    "inexperienced", inexperienced
            ));
        }

        return report;
    }

    //new methods
    private Team loadTeamForUpdate(Team cachedTeam) {
        return teamRepository.findById(cachedTeam.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Team not found"));
    }

    private Team saveRoster(Team cachedTeam, Team updatedTeam) {
        Team savedTeam = teamRepository.save(updatedTeam);
        teams.set(teams.indexOf(cachedTeam), savedTeam);
        return savedTeam;
    }
}